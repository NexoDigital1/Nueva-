import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Edit3,
  Mail,
  MapPin,
  MessageCircle,
  PhoneCall,
  Save,
  Settings,
  Star,
  X,
} from 'lucide-react';
import type { SocialPromotionLinksConfig } from '../types/nexo.ts';

function formatWhatsappDigits(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return `52${digits}`;
  return digits;
}

const DEFAULT_SOCIAL_LINKS: SocialPromotionLinksConfig = {
  googleReviewsUrl:
    'https://www.google.com/maps/search/Nexo+Digital+Mexicali+Rese%C3%B1as',
  googleMapsUrl: 'https://www.google.com/maps/place/Mexicali,+B.C.',
  facebookUrl: 'https://www.facebook.com/nexodigitalmexicali',
  instagramUrl: 'https://www.instagram.com/nexodigitalmexicali',
  tiktokUrl: 'https://www.tiktok.com/@nexodigitalmexicali',
  youtubeUrl: 'https://www.youtube.com/@nexodigitalmexicali',
  promotionBadgeText:
    'Red de Promoción para Pequeños Negocios en Mexicali · Síguenos y califícanos 5★ en Google',
};

interface FooterContactProps {
  brandName?: string;
  cityLabel?: string;
  officialWhatsapp?: string;
  contactEmail?: string;
  socialLinks?: SocialPromotionLinksConfig;
  variant?: 'footer' | 'compact';
  isOwnerMode?: boolean;
  onUpdateContact?: (updates: {
    officialWhatsapp: string;
    contactEmail: string;
    cityLabel: string;
    socialLinks?: SocialPromotionLinksConfig;
  }) => void;
  onOpenAdminGeneral?: () => void;
}

export const FooterContact: React.FC<FooterContactProps> = ({
  brandName = 'NEXO DIGITAL MEXICALI',
  cityLabel = 'Mexicali, Baja California',
  officialWhatsapp = '686 281 3710',
  contactEmail = 'contacto@nexodigitalmexicali.com',
  socialLinks,
  variant = 'footer',
  isOwnerMode = false,
  onUpdateContact,
  onOpenAdminGeneral,
}) => {
  const [copiedField, setCopiedField] = useState<'whatsapp' | 'email' | null>(
    null
  );
  const [isEditingInline, setIsEditingInline] = useState<boolean>(false);

  const displayWhatsapp =
    officialWhatsapp && officialWhatsapp.trim().length > 0
      ? officialWhatsapp.trim()
      : '686 281 3710';

  const displayEmail =
    contactEmail && contactEmail.trim().length > 0
      ? contactEmail.trim()
      : 'contacto@nexodigitalmexicali.com';

  const resolvedSocialLinks: SocialPromotionLinksConfig = {
    ...DEFAULT_SOCIAL_LINKS,
    ...(socialLinks || {}),
  };

  const [draftWhatsapp, setDraftWhatsapp] = useState<string>(displayWhatsapp);
  const [draftEmail, setDraftEmail] = useState<string>(displayEmail);
  const [draftCity, setDraftCity] = useState<string>(cityLabel);
  const [draftSocialLinks, setDraftSocialLinks] =
    useState<SocialPromotionLinksConfig>(resolvedSocialLinks);

  useEffect(() => {
    setDraftWhatsapp(displayWhatsapp);
    setDraftEmail(displayEmail);
    setDraftCity(cityLabel);
    setDraftSocialLinks({
      ...DEFAULT_SOCIAL_LINKS,
      ...(socialLinks || {}),
    });
  }, [displayWhatsapp, displayEmail, cityLabel, socialLinks]);

  useEffect(() => {
    if (!isOwnerMode) {
      setIsEditingInline(false);
    }
  }, [isOwnerMode]);

  const cleanWaDigits = formatWhatsappDigits(displayWhatsapp) || '526862813710';
  const whatsappUrl = `https://wa.me/${cleanWaDigits}?text=${encodeURIComponent(
    `Hola ${brandName}, me gustaría solicitar información o una demostración para mi negocio en Mexicali.`
  )}`;
  const telUrl = `tel:+${cleanWaDigits}`;
  const mailtoUrl = `mailto:${displayEmail}?subject=${encodeURIComponent(
    `Solicitud de información — ${brandName}`
  )}`;

  const handleCopy = async (value: string, field: 'whatsapp' | 'email') => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(value);
        setCopiedField(field);
        window.setTimeout(() => {
          setCopiedField((prev) => (prev === field ? null : prev));
        }, 2200);
      }
    } catch {
      // Ignorar si el portapapeles no está disponible
    }
  };

  const handleSaveInline = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onUpdateContact) return;
    onUpdateContact({
      officialWhatsapp: draftWhatsapp.trim() || '686 281 3710',
      contactEmail: draftEmail.trim() || 'contacto@nexodigitalmexicali.com',
      cityLabel: draftCity.trim() || 'Mexicali, Baja California',
      socialLinks: {
        googleReviewsUrl:
          draftSocialLinks.googleReviewsUrl.trim() ||
          DEFAULT_SOCIAL_LINKS.googleReviewsUrl,
        googleMapsUrl:
          draftSocialLinks.googleMapsUrl.trim() ||
          DEFAULT_SOCIAL_LINKS.googleMapsUrl,
        facebookUrl:
          draftSocialLinks.facebookUrl.trim() ||
          DEFAULT_SOCIAL_LINKS.facebookUrl,
        instagramUrl:
          draftSocialLinks.instagramUrl.trim() ||
          DEFAULT_SOCIAL_LINKS.instagramUrl,
        tiktokUrl:
          draftSocialLinks.tiktokUrl.trim() || DEFAULT_SOCIAL_LINKS.tiktokUrl,
        youtubeUrl:
          draftSocialLinks.youtubeUrl.trim() ||
          DEFAULT_SOCIAL_LINKS.youtubeUrl,
        promotionBadgeText:
          draftSocialLinks.promotionBadgeText.trim() ||
          DEFAULT_SOCIAL_LINKS.promotionBadgeText,
      },
    });
    setIsEditingInline(false);
  };

  if (variant === 'compact') {
    return (
      <div
        aria-label="Contacto oficial de NEXO DIGITAL MEXICALI"
        className="nexo-obsidian-card rounded-2xl p-4 sm:p-5 border border-[#38BDF8]/30 space-y-3.5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
          <div className="space-y-1">
            <div className="inline-flex flex-wrap items-center gap-2 text-[11px] font-mono font-bold text-[#BAE6FD]">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>CONTACTO OFICIAL DIRECTO · {cityLabel.toUpperCase()}</span>
              {isOwnerMode && (
                <button
                  type="button"
                  onClick={() => setIsEditingInline((prev) => !prev)}
                  className="px-2 py-0.5 rounded-md bg-[#0284C7]/30 hover:bg-[#0284C7]/50 text-[#BAE6FD] border border-[#38BDF8]/40 text-[10px] font-mono font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Edit3 className="h-3 w-3" />
                  <span>
                    {isEditingInline ? 'Cerrar editor' : '100% Editable'}
                  </span>
                </button>
              )}
            </div>
            <div className="text-xs sm:text-sm font-bold text-white">
              Atención inmediata por WhatsApp Oficial, Redes y Google Reseñas
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white border border-emerald-400/40 text-xs font-extrabold transition-colors whitespace-nowrap"
            >
              <MessageCircle className="h-4 w-4 text-emerald-200 shrink-0" />
              <span>WhatsApp:</span>
              <span className="font-mono">{displayWhatsapp}</span>
            </a>

            <a
              href={mailtoUrl}
              className="nexo-chrome-btn inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap"
            >
              <Mail className="h-3.5 w-3.5 text-[#38BDF8] shrink-0" />
              <span className="font-mono truncate max-w-[230px]">
                {displayEmail}
              </span>
            </a>
          </div>
        </div>

        {isOwnerMode && isEditingInline && (
          <form
            onSubmit={handleSaveInline}
            className="pt-3 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-2.5"
          >
            <div>
              <label className="block text-[10px] font-mono text-[#BAE6FD] mb-1">
                WHATSAPP OFICIAL (100% EDITABLE)
              </label>
              <input
                type="text"
                value={draftWhatsapp}
                onChange={(e) => setDraftWhatsapp(e.target.value)}
                placeholder="686 281 3710"
                className="w-full rounded-xl bg-black/60 border border-[#38BDF8]/40 px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#38BDF8]"
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono text-[#BAE6FD] mb-1">
                CORREO ELECTRÓNICO OFICIAL
              </label>
              <input
                type="email"
                value={draftEmail}
                onChange={(e) => setDraftEmail(e.target.value)}
                placeholder="contacto@nexodigitalmexicali.com"
                className="w-full rounded-xl bg-black/60 border border-[#38BDF8]/40 px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#38BDF8]"
              />
            </div>
            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="nexo-gold-cta flex-1 py-2 px-3 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Guardar cambios</span>
              </button>
              <button
                type="button"
                onClick={() => setIsEditingInline(false)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                aria-label="Cancelar edición"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    );
  }

  return (
    <section
      aria-label="Canales de contacto oficial, redes sociales y Google Reseñas en Mexicali"
      className="nexo-obsidian-card rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-[#38BDF8]/30 space-y-5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6">
        {/* Encabezado de identidad y ubicación oficial */}
        <div className="space-y-1.5 max-w-md">
          <div className="inline-flex flex-wrap items-center gap-2 text-[11px] font-mono font-bold text-[#BAE6FD]">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span>CANALES OFICIALES DE ATENCIÓN · {brandName}</span>
          </div>
          <h3 className="font-display text-base sm:text-lg font-extrabold text-white tracking-tight">
            ¿Listo para conectar y promocionar tu negocio en Mexicali?
          </h3>
          <p className="text-xs text-[#CBD5E1] leading-relaxed flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-[#38BDF8] shrink-0" />
            <span>
              {cityLabel} · Atención directa para comercios locales y frontera
              ES/EN
            </span>
          </p>

          {/* Controles de edición rápida exclusivos de Nuestro Control (Ocultos 100% al cliente) */}
          {isOwnerMode && (
            <div className="pt-1.5 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setIsEditingInline((prev) => !prev)}
                className="px-3 py-1.5 rounded-xl bg-[#0284C7]/25 hover:bg-[#0284C7]/45 text-[#BAE6FD] border border-[#38BDF8]/45 text-[11px] font-mono font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5 text-[#38BDF8]" />
                <span>
                  {isEditingInline
                    ? 'Cerrar edición rápida'
                    : 'Editar WhatsApp, Redes y Google Reseñas (100% Editable)'}
                </span>
              </button>
              {onOpenAdminGeneral && (
                <button
                  type="button"
                  onClick={onOpenAdminGeneral}
                  className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-[#CBD5E1] hover:text-white border border-white/15 text-[11px] font-mono inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Settings className="h-3 w-3 text-[#38BDF8]" />
                  <span>Panel Admin</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Tarjetas gemelas de contacto oficial: WhatsApp 686 281 3710 + Email */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full lg:w-auto lg:min-w-[540px]">
          {/* Tarjeta 1: WhatsApp Oficial 686 281 3710 */}
          <div className="rounded-2xl bg-white/[0.04] border border-emerald-400/35 p-3.5 sm:p-4 flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="h-9 w-9 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shrink-0">
                  <MessageCircle className="h-4 w-4 text-emerald-300" />
                </span>
                <div className="min-w-0">
                  <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-emerald-300">
                    WhatsApp Oficial Directo
                  </div>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-sm sm:text-base font-extrabold text-white hover:text-emerald-200 transition-colors block truncate"
                  >
                    {displayWhatsapp}
                  </a>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleCopy(displayWhatsapp, 'whatsapp')}
                title="Copiar número de WhatsApp"
                aria-label="Copiar número oficial de WhatsApp"
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-[#CBD5E1] hover:text-white border border-white/10 transition-colors cursor-pointer shrink-0"
              >
                {copiedField === 'whatsapp' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <MessageCircle className="h-3.5 w-3.5 text-emerald-200 shrink-0" />
                <span>Enviar WhatsApp</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
              </a>
              <a
                href={telUrl}
                title={`Llamar al ${displayWhatsapp}`}
                aria-label={`Llamar al ${displayWhatsapp}`}
                className="py-2 px-2.5 rounded-xl bg-white/5 hover:bg-white/15 text-[#E2E8F0] border border-white/15 text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors shrink-0"
              >
                <PhoneCall className="h-3.5 w-3.5 text-[#38BDF8]" />
                <span className="hidden sm:inline">Llamar</span>
              </a>
            </div>
          </div>

          {/* Tarjeta 2: Correo Electrónico Oficial */}
          <div className="rounded-2xl bg-white/[0.04] border border-[#38BDF8]/35 p-3.5 sm:p-4 flex flex-col justify-between gap-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="ios27-icon-squircle h-9 w-9 shrink-0">
                  <Mail className="h-4 w-4 text-[#38BDF8]" />
                </span>
                <div className="min-w-0">
                  <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#BAE6FD]">
                    Correo Electrónico Oficial
                  </div>
                  <a
                    href={mailtoUrl}
                    className="font-mono text-xs sm:text-sm font-bold text-white hover:text-[#BAE6FD] transition-colors block truncate"
                    title={displayEmail}
                  >
                    {displayEmail}
                  </a>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleCopy(displayEmail, 'email')}
                title="Copiar correo electrónico oficial"
                aria-label="Copiar correo electrónico oficial"
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-[#CBD5E1] hover:text-white border border-white/10 transition-colors cursor-pointer shrink-0"
              >
                {copiedField === 'email' ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={mailtoUrl}
                className="nexo-gold-cta flex-1 py-2 px-3 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-all whitespace-nowrap"
              >
                <Mail className="h-3.5 w-3.5 shrink-0" />
                <span>Escribir Correo</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* BARRA DE PROMOCIÓN LOCAL EN MEXICALI: GOOGLE RESEÑAS 5★ + REDES SOCIALES OFICIALES */}
      <div className="pt-4 border-t border-white/10 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-amber-300 uppercase tracking-wider">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400 shrink-0" />
            <span>IMPULSO Y PROMOCIÓN A PEQUEÑOS NEGOCIOS DE MEXICALI</span>
          </div>
          <p className="text-xs text-slate-300">
            {resolvedSocialLinks.promotionBadgeText}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* 1. Insignia Destacada: Google Reseñas 5.0 ★ & Google Maps */}
          <a
            href={resolvedSocialLinks.googleReviewsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Ver y dejar reseña 5 estrellas en Google Reseñas y Google Maps Mexicali"
            title="Google Reseñas 5.0★ · Impulsando Pequeños Negocios en Mexicali"
            className="group inline-flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-white/[0.08] hover:bg-white/[0.15] border border-amber-400/50 hover:border-amber-300 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_6px_18px_-4px_rgba(251,191,36,0.25)] transition-all"
          >
            {/* Logotipo oficial G de Google en SVG */}
            <span className="h-7 w-7 rounded-xl bg-white flex items-center justify-center shrink-0 shadow-xs">
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <path
                  fill="#4285F4"
                  d="M23.49 12.275c0-.85-.075-1.665-.215-2.45H12v4.635h6.445c-.28 1.495-1.125 2.765-2.395 3.615v3.005h3.875c2.265-2.085 3.565-5.155 3.565-8.805Z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.955-1.075 7.94-2.92l-3.875-3.005c-1.075.72-2.45 1.145-4.065 1.145-3.125 0-5.77-2.11-6.715-4.945H1.28v3.1C3.255 21.3 7.31 24 12 24Z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.285 14.275A7.19 7.19 0 0 1 4.91 12c0-.79.135-1.555.375-2.275v-3.1H1.28A11.98 11.98 0 0 0 0 12c0 1.935.465 3.765 1.28 5.375l4.005-3.1Z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.78c1.76 0 3.34.605 4.585 1.795l3.435-3.435C17.95 1.19 15.235 0 12 0 7.31 0 3.255 2.7 1.28 6.625l4.005 3.1C6.23 6.89 8.875 4.78 12 4.78Z"
                />
              </svg>
            </span>

            <div className="text-left leading-tight">
              <div className="flex items-center gap-1">
                <span className="text-xs font-extrabold text-white">
                  Google Reseñas
                </span>
                <span className="text-[11px] font-mono font-extrabold text-amber-300">
                  5.0
                </span>
                <span
                  aria-hidden="true"
                  className="inline-flex items-center text-amber-400 text-[10px]"
                >
                  ★★★★★
                </span>
              </div>
              <span className="text-[10px] font-mono text-[#BAE6FD] block">
                Directorio Local & Google Maps MXL
              </span>
            </div>
            <ArrowUpRight className="h-3.5 w-3.5 text-amber-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
          </a>

          {/* 2. Facebook Oficial */}
          <a
            href={resolvedSocialLinks.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook Oficial NEXO DIGITAL MEXICALI"
            title="Facebook Oficial · Promoción de Negocios en Mexicali"
            className="inline-flex items-center gap-2 px-3 py-2 rounded-2xl bg-white/[0.05] hover:bg-[#1877F2]/25 border border-white/15 hover:border-[#1877F2] text-slate-200 hover:text-white transition-all"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-4 w-4 text-[#38BDF8]"
              aria-hidden="true"
            >
              <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12Z" />
            </svg>
            <span className="text-xs font-bold">Facebook</span>
          </a>

          {/* 3. Instagram Oficial */}
          <a
            href={resolvedSocialLinks.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram Oficial NEXO DIGITAL MEXICALI"
            title="Instagram Oficial · Escaparate de Comercios Cachanillas"
            className="inline-flex items-center gap-2 px-3 py-2 rounded-2xl bg-white/[0.05] hover:bg-pink-500/20 border border-white/15 hover:border-pink-400 text-slate-200 hover:text-white transition-all"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-4 w-4 text-pink-400"
              aria-hidden="true"
            >
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069ZM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0Zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881Z" />
            </svg>
            <span className="text-xs font-bold">Instagram</span>
          </a>

          {/* 4. TikTok Oficial */}
          <a
            href={resolvedSocialLinks.tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="TikTok Oficial NEXO DIGITAL MEXICALI"
            title="TikTok Oficial · Videos de Negocios Locales en Mexicali"
            className="inline-flex items-center gap-2 px-3 py-2 rounded-2xl bg-white/[0.05] hover:bg-cyan-500/20 border border-white/15 hover:border-cyan-300 text-slate-200 hover:text-white transition-all"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-4 w-4 text-cyan-300"
              aria-hidden="true"
            >
              <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1Z" />
            </svg>
            <span className="text-xs font-bold">TikTok</span>
          </a>

          {/* 5. YouTube Oficial */}
          <a
            href={resolvedSocialLinks.youtubeUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="YouTube Oficial NEXO DIGITAL MEXICALI"
            title="YouTube Oficial · Demos y Casos de Éxito en Mexicali"
            className="inline-flex items-center gap-2 px-3 py-2 rounded-2xl bg-white/[0.05] hover:bg-rose-500/20 border border-white/15 hover:border-rose-400 text-slate-200 hover:text-white transition-all"
          >
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-4 w-4 text-rose-400"
              aria-hidden="true"
            >
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z" />
            </svg>
            <span className="text-xs font-bold">YouTube</span>
          </a>
        </div>
      </div>

      {/* Editor en línea 100% Editable (Visible solo en Nuestro Control cuando el usuario toca Editar) */}
      {isOwnerMode && isEditingInline && (
        <form
          onSubmit={handleSaveInline}
          className="pt-4 border-t border-white/15 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-mono font-bold text-[#BAE6FD] mb-1">
                1. WHATSAPP OFICIAL (SE ACTUALIZA EN TODA LA WEB)
              </label>
              <input
                type="text"
                value={draftWhatsapp}
                onChange={(e) => setDraftWhatsapp(e.target.value)}
                placeholder="686 281 3710"
                className="w-full rounded-xl bg-black/65 border border-[#38BDF8]/45 px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#38BDF8]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono font-bold text-[#BAE6FD] mb-1">
                2. CORREO ELECTRÓNICO OFICIAL
              </label>
              <input
                type="email"
                value={draftEmail}
                onChange={(e) => setDraftEmail(e.target.value)}
                placeholder="contacto@nexodigitalmexicali.com"
                className="w-full rounded-xl bg-black/65 border border-[#38BDF8]/45 px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#38BDF8]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono font-bold text-[#BAE6FD] mb-1">
                3. CIUDAD / COBERTURA OFICIAL
              </label>
              <input
                type="text"
                value={draftCity}
                onChange={(e) => setDraftCity(e.target.value)}
                placeholder="Mexicali, Baja California"
                className="w-full rounded-xl bg-black/65 border border-[#38BDF8]/45 px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#38BDF8]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-2 border-t border-white/10">
            <div>
              <label className="block text-[10px] font-mono font-bold text-amber-300 mb-1">
                4. ENLACE GOOGLE RESEÑAS 5★ / GOOGLE MAPS
              </label>
              <input
                type="url"
                value={draftSocialLinks.googleReviewsUrl}
                onChange={(e) =>
                  setDraftSocialLinks({
                    ...draftSocialLinks,
                    googleReviewsUrl: e.target.value,
                  })
                }
                placeholder="https://g.page/r/..."
                className="w-full rounded-xl bg-black/65 border border-amber-400/45 px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-amber-300"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono font-bold text-[#BAE6FD] mb-1">
                5. FACEBOOK OFICIAL (PROMOCIÓN NEGOCIOS MXL)
              </label>
              <input
                type="url"
                value={draftSocialLinks.facebookUrl}
                onChange={(e) =>
                  setDraftSocialLinks({
                    ...draftSocialLinks,
                    facebookUrl: e.target.value,
                  })
                }
                placeholder="https://www.facebook.com/..."
                className="w-full rounded-xl bg-black/65 border border-[#38BDF8]/45 px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-[#38BDF8]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono font-bold text-pink-300 mb-1">
                6. INSTAGRAM OFICIAL
              </label>
              <input
                type="url"
                value={draftSocialLinks.instagramUrl}
                onChange={(e) =>
                  setDraftSocialLinks({
                    ...draftSocialLinks,
                    instagramUrl: e.target.value,
                  })
                }
                placeholder="https://www.instagram.com/..."
                className="w-full rounded-xl bg-black/65 border border-pink-400/45 px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-pink-300"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono font-bold text-cyan-300 mb-1">
                7. TIKTOK OFICIAL
              </label>
              <input
                type="url"
                value={draftSocialLinks.tiktokUrl}
                onChange={(e) =>
                  setDraftSocialLinks({
                    ...draftSocialLinks,
                    tiktokUrl: e.target.value,
                  })
                }
                placeholder="https://www.tiktok.com/@..."
                className="w-full rounded-xl bg-black/65 border border-cyan-400/45 px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyan-300"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono font-bold text-rose-300 mb-1">
                8. YOUTUBE OFICIAL
              </label>
              <input
                type="url"
                value={draftSocialLinks.youtubeUrl}
                onChange={(e) =>
                  setDraftSocialLinks({
                    ...draftSocialLinks,
                    youtubeUrl: e.target.value,
                  })
                }
                placeholder="https://www.youtube.com/@..."
                className="w-full rounded-xl bg-black/65 border border-rose-400/45 px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-rose-300"
              />
            </div>

            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="nexo-gold-cta flex-1 py-2.5 px-4 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Guardar Redes y Contacto</span>
              </button>
              <button
                type="button"
                onClick={() => setIsEditingInline(false)}
                className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                title="Cancelar"
                aria-label="Cancelar edición"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </form>
      )}
    </section>
  );
};

