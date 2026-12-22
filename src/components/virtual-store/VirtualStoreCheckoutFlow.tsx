import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  MapPin,
  MessageCircle,
  Mail,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import type {
  VirtualStoreBuyerInfo,
  VirtualStoreCartItem,
  VirtualStoreConfig,
  VirtualStoreCurrency,
  VirtualStoreDeliveryMethod,
  VirtualStoreOrder,
} from '../../types/virtualStore.ts';
import { VirtualStoreImage } from './VirtualStoreImage.tsx';

interface VirtualStoreCheckoutFlowProps {
  storeId: string;
  config: VirtualStoreConfig;
  items: VirtualStoreCartItem[];
  deliveryMethods: VirtualStoreDeliveryMethod[];
  onBackToStore: () => void;
  onOrderConfirmed: (order: VirtualStoreOrder, updatedStock: Array<{ productId: string; stock: number }>) => void;
}

type CheckoutStep = 'buyer' | 'delivery' | 'review' | 'confirmed';

function formatPrice(amount: number, currency: VirtualStoreCurrency): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency,
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export const VirtualStoreCheckoutFlow: React.FC<VirtualStoreCheckoutFlowProps> = ({
  storeId,
  config,
  items,
  deliveryMethods,
  onBackToStore,
  onOrderConfirmed,
}) => {
  const [step, setStep] = useState<CheckoutStep>('buyer');
  const [buyer, setBuyer] = useState<VirtualStoreBuyerInfo>({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    neighborhood: '',
    city: 'Mexicali',
    postalCode: '',
    reference: '',
    notes: '',
  });
  const [deliveryMethodId, setDeliveryMethodId] = useState<string>(deliveryMethods[0]?.id || '');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<VirtualStoreOrder | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const selectedMethod = useMemo(
    () => deliveryMethods.find((m) => m.id === deliveryMethodId) || deliveryMethods[0],
    [deliveryMethods, deliveryMethodId]
  );

  const subtotal = useMemo(
    () =>
      Math.round(
        (items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0) + Number.EPSILON) * 100
      ) / 100,
    [items]
  );

  const freeShippingApplied = Boolean(
    selectedMethod &&
      selectedMethod.fee > 0 &&
      typeof selectedMethod.freeAbove === 'number' &&
      subtotal >= selectedMethod.freeAbove
  );
  const deliveryFee = selectedMethod ? (freeShippingApplied ? 0 : selectedMethod.fee) : 0;
  const total = Math.round((subtotal + deliveryFee + Number.EPSILON) * 100) / 100;

  const validateBuyerStep = (): boolean => {
    setErrorMsg('');
    if (buyer.fullName.trim().length < 3) {
      setErrorMsg('Escribe tu nombre completo para registrar el pedido.');
      return false;
    }
    const digits = buyer.phone.replace(/\D/g, '');
    if (digits.length < 8 || digits.length > 15) {
      setErrorMsg('Ingresa un teléfono o WhatsApp válido de 8 a 15 dígitos.');
      return false;
    }
    if (buyer.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(buyer.email.trim())) {
      setErrorMsg('El correo electrónico no parece válido.');
      return false;
    }
    return true;
  };

  const validateDeliveryStep = (): boolean => {
    setErrorMsg('');
    if (!selectedMethod) {
      setErrorMsg('Selecciona un método de entrega.');
      return false;
    }
    if (selectedMethod.requiresAddress) {
      if (!buyer.address || buyer.address.trim().length < 6) {
        setErrorMsg('Ingresa calle y número para la entrega a domicilio.');
        return false;
      }
      if (!buyer.city || buyer.city.trim().length < 2) {
        setErrorMsg('Indica la ciudad de entrega.');
        return false;
      }
    }
    return true;
  };

  const handleConfirmOrder = async () => {
    if (!selectedMethod) return;
    setErrorMsg('');
    setSubmitting(true);

    try {
      const response = await fetch(`/api/virtual-stores/${encodeURIComponent(storeId)}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            selectedVariantOptionIds: Object.fromEntries(
              Object.entries(item.selectedVariants).map(([groupId, val]) => [groupId, val.optionId])
            ),
          })),
          deliveryMethodId: selectedMethod.id,
          buyer,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data?.order) {
        setErrorMsg(data?.error || 'No se pudo confirmar el pedido. Revisa los datos e intenta de nuevo.');
        return;
      }

      setConfirmedOrder(data.order as VirtualStoreOrder);
      setStep('confirmed');
      onOrderConfirmed(
        data.order as VirtualStoreOrder,
        Array.isArray(data.updatedStock) ? data.updatedStock : []
      );
    } catch {
      setErrorMsg('Error de conexión al confirmar tu pedido. Intenta nuevamente.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopySummary = async () => {
    if (!confirmedOrder) return;
    try {
      await navigator.clipboard.writeText(confirmedOrder.summaryText);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      setErrorMsg('No se pudo copiar automáticamente. Puedes usar el botón de envío.');
    }
  };

  const stepsMeta: Array<{ key: CheckoutStep; label: string }> = [
    { key: 'buyer', label: '1. Tus datos' },
    { key: 'delivery', label: '2. Entrega' },
    { key: 'review', label: '3. Resumen' },
    { key: 'confirmed', label: '4. Confirmación' },
  ];

  const activeIdx = stepsMeta.findIndex((s) => s.key === step);

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Top return & progress */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE0DC] pb-5">
        <button
          type="button"
          onClick={onBackToStore}
          className="inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium text-[#4F575F] transition-colors hover:text-[#14171A]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Volver a la tienda</span>
        </button>

        <ol className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium">
          {stepsMeta.map((s, idx) => (
            <li
              key={s.key}
              className={`whitespace-nowrap ${
                idx === activeIdx
                  ? 'font-semibold text-[#1C4532]'
                  : idx < activeIdx
                    ? 'text-[#14171A]'
                    : 'text-[#8C949C]'
              }`}
            >
              {s.label}
            </li>
          ))}
        </ol>
      </div>

      {/* Confirmation Screen */}
      {step === 'confirmed' && confirmedOrder ? (
        <div className="mx-auto max-w-2xl border border-[#DCE0DC] bg-white p-6 sm:p-10">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-[#1C4532]" />
            <div>
              <p className="text-[11px] font-semibold tracking-[0.14em] text-[#1C4532] uppercase">
                Pedido registrado · Demostración
              </p>
              <h1
                className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-[#14171A] sm:text-3xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Gracias, {confirmedOrder.buyer.fullName.split(' ')[0]}
              </h1>
              <p className="mt-1.5 text-sm text-[#4F575F]">
                Tu pedido de demostración quedó guardado con el folio{' '}
                <strong
                  className="font-semibold text-[#14171A]"
                  style={{ fontFamily: 'var(--font-mono)' }}
                >
                  {confirmedOrder.orderCode}
                </strong>
                . No se realizó ningún cargo bancario.
              </p>
            </div>
          </div>

          <div className="mt-6 border-t border-b border-[#ECEEEB] py-5">
            <h2 className="text-[11px] font-semibold tracking-[0.14em] text-[#5A626A] uppercase">
              Detalle confirmado
            </h2>
            <ul className="mt-3 divide-y divide-[#F0F2F0] text-sm">
              {confirmedOrder.items.map((item, idx) => (
                <li key={`${item.productId}-${idx}`} className="flex items-baseline justify-between gap-4 py-2">
                  <div>
                    <p className="font-medium text-[#14171A]">
                      {item.quantity}x {item.name}
                    </p>
                    {item.variantSummary && (
                      <p className="text-xs text-[#5A626A]">{item.variantSummary}</p>
                    )}
                  </div>
                  <span className="shrink-0 font-medium text-[#14171A] tabular-nums">
                    {formatPrice(item.lineTotal, confirmedOrder.currency)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-1.5 border-t border-[#ECEEEB] pt-4 text-sm">
              <div className="flex justify-between text-[#4F575F]">
                <dt>Subtotal</dt>
                <dd className="tabular-nums">
                  {formatPrice(confirmedOrder.subtotal, confirmedOrder.currency)}
                </dd>
              </div>
              <div className="flex justify-between text-[#4F575F]">
                <dt>Entrega ({confirmedOrder.deliveryMethod.label})</dt>
                <dd className="tabular-nums">
                  {confirmedOrder.deliveryFee === 0
                    ? 'Sin costo'
                    : formatPrice(confirmedOrder.deliveryFee, confirmedOrder.currency)}
                </dd>
              </div>
              <div className="flex justify-between pt-2 text-base font-semibold text-[#14171A]">
                <dt>Total</dt>
                <dd className="tabular-nums">
                  {formatPrice(confirmedOrder.total, confirmedOrder.currency)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 text-xs text-[#4F575F] sm:grid-cols-2">
            <div>
              <p className="font-semibold tracking-wide text-[#14171A] uppercase">Contacto</p>
              <p className="mt-1">{confirmedOrder.buyer.fullName}</p>
              <p>{confirmedOrder.buyer.phone}</p>
              {confirmedOrder.buyer.email && <p>{confirmedOrder.buyer.email}</p>}
            </div>
            <div>
              <p className="font-semibold tracking-wide text-[#14171A] uppercase">Entrega</p>
              <p className="mt-1 font-medium text-[#14171A]">{confirmedOrder.deliveryMethod.label}</p>
              <p>{confirmedOrder.deliveryMethod.etaLabel}</p>
              {confirmedOrder.deliveryMethod.requiresAddress ? (
                <p>
                  {[
                    confirmedOrder.buyer.address,
                    confirmedOrder.buyer.neighborhood,
                    confirmedOrder.buyer.city,
                    confirmedOrder.buyer.postalCode ? `C.P. ${confirmedOrder.buyer.postalCode}` : '',
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </p>
              ) : (
                <p>{confirmedOrder.deliveryMethod.pickupLocation}</p>
              )}
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href={confirmedOrder.dispatchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-md bg-[#1C4532] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#143324]"
            >
              {confirmedOrder.dispatchChannel === 'email' ? (
                <Mail className="h-4 w-4" />
              ) : (
                <MessageCircle className="h-4 w-4" />
              )}
              <span>
                Enviar por {confirmedOrder.dispatchChannel === 'email' ? 'correo' : 'WhatsApp'}
              </span>
              <ExternalLink className="h-3.5 w-3.5 opacity-80" />
            </a>
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md border border-[#CFD5CF] bg-white px-4 text-sm font-medium text-[#14171A] transition-colors hover:bg-[#F5F6F4]"
            >
              {copiedSummary ? <Check className="h-4 w-4 text-[#1C4532]" /> : <Copy className="h-4 w-4" />}
              <span>{copiedSummary ? 'Resumen copiado' : 'Copiar resumen'}</span>
            </button>
          </div>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={onBackToStore}
              className="cursor-pointer text-xs font-semibold text-[#1C4532] underline underline-offset-4"
            >
              Seguir explorando {config.brandName}
            </button>
          </div>
        </div>
      ) : (
        /* Steps 1 - 3 with Sticky Summary Column */
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="border border-[#DCE0DC] bg-white p-5 sm:p-8">
              {errorMsg && (
                <div
                  role="alert"
                  className="mb-5 border border-[#FECDD3] bg-[#FFF1F2] px-4 py-3 text-xs font-medium text-[#9F1239]"
                >
                  {errorMsg}
                </div>
              )}

              {step === 'buyer' && (
                <form
                  className="space-y-5"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (validateBuyerStep()) setStep('delivery');
                  }}
                >
                  <div>
                    <h1
                      className="text-xl font-semibold text-[#14171A]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      Datos del comprador
                    </h1>
                    <p className="mt-1 text-xs text-[#5A626A]">
                      Usamos estos datos únicamente para generar el resumen de demostración de tu pedido.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-xs font-medium text-[#14171A]">
                        Nombre completo *
                      </label>
                      <input
                        type="text"
                        required
                        value={buyer.fullName}
                        onChange={(e) => setBuyer((b) => ({ ...b, fullName: e.target.value }))}
                        placeholder="Ej. Andrea Morales"
                        className="h-10 w-full rounded-md border border-[#CFD5CF] bg-white px-3 text-sm text-[#14171A] focus:border-[#1C4532] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-[#14171A]">
                        Teléfono / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        value={buyer.phone}
                        onChange={(e) => setBuyer((b) => ({ ...b, phone: e.target.value }))}
                        placeholder="Ej. 686 123 4567"
                        className="h-10 w-full rounded-md border border-[#CFD5CF] bg-white px-3 text-sm text-[#14171A] focus:border-[#1C4532] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs font-medium text-[#14171A]">
                        Correo electrónico (opcional)
                      </label>
                      <input
                        type="email"
                        value={buyer.email}
                        onChange={(e) => setBuyer((b) => ({ ...b, email: e.target.value }))}
                        placeholder="correo@ejemplo.com"
                        className="h-10 w-full rounded-md border border-[#CFD5CF] bg-white px-3 text-sm text-[#14171A] focus:border-[#1C4532] focus:outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-xs font-medium text-[#14171A]">
                        Notas adicionales (opcional)
                      </label>
                      <textarea
                        rows={2}
                        value={buyer.notes || ''}
                        onChange={(e) => setBuyer((b) => ({ ...b, notes: e.target.value }))}
                        placeholder="Horario preferido, empaque para regalo o indicaciones especiales"
                        className="w-full rounded-md border border-[#CFD5CF] bg-white px-3 py-2 text-sm text-[#14171A] focus:border-[#1C4532] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="h-11 cursor-pointer rounded-md bg-[#1C4532] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#143324]"
                    >
                      Continuar a entrega
                    </button>
                  </div>
                </form>
              )}

              {step === 'delivery' && (
                <form
                  className="space-y-5"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (validateDeliveryStep()) setStep('review');
                  }}
                >
                  <div>
                    <h1
                      className="text-xl font-semibold text-[#14171A]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      Método de entrega
                    </h1>
                    <p className="mt-1 text-xs text-[#5A626A]">
                      El total se actualiza automáticamente según el método elegido.
                    </p>
                  </div>

                  <div className="space-y-3">
                    {deliveryMethods.map((method) => {
                      const active = method.id === selectedMethod?.id;
                      const isFree =
                        method.fee === 0 ||
                        (typeof method.freeAbove === 'number' && subtotal >= method.freeAbove);
                      return (
                        <label
                          key={method.id}
                          className={`flex cursor-pointer items-start gap-3 border p-4 transition-colors ${
                            active
                              ? 'border-[#1C4532] bg-[#F2F7F4]'
                              : 'border-[#DCE0DC] bg-white hover:border-[#9FA7A1]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="deliveryMethod"
                            checked={active}
                            onChange={() => setDeliveryMethodId(method.id)}
                            className="mt-1 accent-[#1C4532]"
                          />
                          <div className="flex-1">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#14171A]">
                                {method.requiresAddress ? (
                                  <Truck className="h-4 w-4 text-[#1C4532]" />
                                ) : (
                                  <MapPin className="h-4 w-4 text-[#1C4532]" />
                                )}
                                {method.label}
                              </span>
                              <span className="text-sm font-semibold text-[#14171A] tabular-nums">
                                {isFree ? 'Sin costo' : formatPrice(method.fee, config.currency)}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-[#4F575F]">
                              {method.description} · {method.etaLabel}
                            </p>
                            {method.pickupLocation && (
                              <p className="mt-1 text-xs font-medium text-[#1C4532]">
                                {method.pickupLocation}
                              </p>
                            )}
                          </div>
                        </label>
                      );
                    })}
                  </div>

                  {selectedMethod?.requiresAddress && (
                    <div className="grid grid-cols-1 gap-4 border-t border-[#ECEEEB] pt-5 sm:grid-cols-2">
                      <div className="sm:col-span-2">
                        <label className="mb-1.5 block text-xs font-medium text-[#14171A]">
                          Calle y número *
                        </label>
                        <input
                          type="text"
                          required
                          value={buyer.address || ''}
                          onChange={(e) => setBuyer((b) => ({ ...b, address: e.target.value }))}
                          placeholder="Ej. Blvd. Benito Juárez 1234"
                          className="h-10 w-full rounded-md border border-[#CFD5CF] bg-white px-3 text-sm text-[#14171A] focus:border-[#1C4532] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-[#14171A]">
                          Colonia
                        </label>
                        <input
                          type="text"
                          value={buyer.neighborhood || ''}
                          onChange={(e) => setBuyer((b) => ({ ...b, neighborhood: e.target.value }))}
                          placeholder="Ej. Zona Dorada"
                          className="h-10 w-full rounded-md border border-[#CFD5CF] bg-white px-3 text-sm text-[#14171A] focus:border-[#1C4532] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-[#14171A]">
                          Ciudad *
                        </label>
                        <input
                          type="text"
                          required
                          value={buyer.city || ''}
                          onChange={(e) => setBuyer((b) => ({ ...b, city: e.target.value }))}
                          placeholder="Ej. Mexicali"
                          className="h-10 w-full rounded-md border border-[#CFD5CF] bg-white px-3 text-sm text-[#14171A] focus:border-[#1C4532] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-[#14171A]">
                          Código postal
                        </label>
                        <input
                          type="text"
                          value={buyer.postalCode || ''}
                          onChange={(e) => setBuyer((b) => ({ ...b, postalCode: e.target.value }))}
                          placeholder="21254"
                          className="h-10 w-full rounded-md border border-[#CFD5CF] bg-white px-3 text-sm text-[#14171A] focus:border-[#1C4532] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-[#14171A]">
                          Referencias
                        </label>
                        <input
                          type="text"
                          value={buyer.reference || ''}
                          onChange={(e) => setBuyer((b) => ({ ...b, reference: e.target.value }))}
                          placeholder="Color de fachada, entre calles"
                          className="h-10 w-full rounded-md border border-[#CFD5CF] bg-white px-3 text-sm text-[#14171A] focus:border-[#1C4532] focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep('buyer')}
                      className="cursor-pointer text-sm font-medium text-[#4F575F] hover:text-[#14171A]"
                    >
                      Volver a datos
                    </button>
                    <button
                      type="submit"
                      className="h-11 cursor-pointer rounded-md bg-[#1C4532] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#143324]"
                    >
                      Revisar pedido
                    </button>
                  </div>
                </form>
              )}

              {step === 'review' && selectedMethod && (
                <div className="space-y-6">
                  <div>
                    <h1
                      className="text-xl font-semibold text-[#14171A]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      Revisa tu pedido antes de confirmar
                    </h1>
                    <p className="mt-1 text-xs text-[#5A626A]">
                      Al confirmar, el servidor valida existencias, recalcula el total oficial y genera tu folio.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-5 border-t border-b border-[#ECEEEB] py-5 text-sm sm:grid-cols-2">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold tracking-wide text-[#5A626A] uppercase">
                          Comprador
                        </span>
                        <button
                          type="button"
                          onClick={() => setStep('buyer')}
                          className="cursor-pointer text-xs font-medium text-[#1C4532] underline"
                        >
                          Editar
                        </button>
                      </div>
                      <p className="mt-1.5 font-medium text-[#14171A]">{buyer.fullName}</p>
                      <p className="text-[#4F575F]">{buyer.phone}</p>
                      {buyer.email && <p className="text-[#4F575F]">{buyer.email}</p>}
                    </div>

                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold tracking-wide text-[#5A626A] uppercase">
                          Entrega
                        </span>
                        <button
                          type="button"
                          onClick={() => setStep('delivery')}
                          className="cursor-pointer text-xs font-medium text-[#1C4532] underline"
                        >
                          Editar
                        </button>
                      </div>
                      <p className="mt-1.5 font-medium text-[#14171A]">{selectedMethod.label}</p>
                      <p className="text-[#4F575F]">{selectedMethod.etaLabel}</p>
                      {selectedMethod.requiresAddress ? (
                        <p className="text-[#4F575F]">
                          {[buyer.address, buyer.neighborhood, buyer.city, buyer.postalCode]
                            .filter(Boolean)
                            .join(', ')}
                        </p>
                      ) : (
                        <p className="text-[#4F575F]">{selectedMethod.pickupLocation}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 bg-[#F5F6F4] p-4 text-xs leading-relaxed text-[#4F575F]">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1C4532]" />
                    <p>{config.paymentNote}</p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setStep('delivery')}
                      className="cursor-pointer text-sm font-medium text-[#4F575F] hover:text-[#14171A]"
                    >
                      Volver a entrega
                    </button>
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleConfirmOrder}
                      data-testid="vs-confirm-order"
                      className="h-11 cursor-pointer rounded-md bg-[#1C4532] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#143324] disabled:cursor-wait disabled:opacity-65"
                    >
                      {submitting ? 'Confirmando pedido...' : 'Confirmar pedido de demostración'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sticky Order Summary */}
          <aside className="lg:col-span-5">
            <div className="border border-[#DCE0DC] bg-white p-5 sm:p-6 lg:sticky lg:top-24">
              <h2
                className="text-sm font-semibold tracking-wide text-[#14171A] uppercase"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Resumen ({items.reduce((s, i) => s + i.quantity, 0)})
              </h2>
              <ul className="mt-4 divide-y divide-[#ECEEEB]">
                {items.map((item) => (
                  <li key={item.lineId} className="flex gap-3 py-3">
                    <div className="h-14 w-14 shrink-0 overflow-hidden border border-[#E2E5E2] bg-[#ECEEEB]">
                      <VirtualStoreImage
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-semibold text-[#14171A]">
                        {item.quantity}x {item.name}
                      </p>
                      {item.variantSummary && (
                        <p className="truncate text-[11px] text-[#5A626A]">{item.variantSummary}</p>
                      )}
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-[#14171A] tabular-nums">
                      {formatPrice(item.unitPrice * item.quantity, config.currency)}
                    </span>
                  </li>
                ))}
              </ul>

              <dl className="mt-4 space-y-2 border-t border-[#ECEEEB] pt-4 text-sm">
                <div className="flex justify-between text-[#4F575F]">
                  <dt>Subtotal</dt>
                  <dd className="tabular-nums">{formatPrice(subtotal, config.currency)}</dd>
                </div>
                <div className="flex justify-between text-[#4F575F]">
                  <dt>Entrega</dt>
                  <dd className="tabular-nums">
                    {deliveryFee === 0 ? 'Sin costo' : formatPrice(deliveryFee, config.currency)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-[#ECEEEB] pt-3 text-base font-semibold text-[#14171A]">
                  <dt>Total</dt>
                  <dd className="tabular-nums">{formatPrice(total, config.currency)}</dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      )}
    </section>
  );
};
