import React, { useState } from 'react';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';

interface VirtualStoreHeaderProps {
  brandName: string;
  announcement?: string;
  cartCount: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenCart: () => void;
  onNavigateSection: (sectionId: 'inicio' | 'coleccion' | 'filosofia') => void;
  onExitToNexo: () => void;
}

export const VirtualStoreHeader: React.FC<VirtualStoreHeaderProps> = ({
  brandName,
  announcement,
  cartCount,
  searchQuery,
  onSearchChange,
  onOpenCart,
  onNavigateSection,
  onExitToNexo,
}) => {
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLink = (target: 'inicio' | 'coleccion' | 'filosofia') => {
    setMobileMenuOpen(false);
    onNavigateSection(target);
  };

  const handleOpenSearch = () => {
    setMobileMenuOpen(false);
    setSearchOpen((prev) => !prev);
  };

  return (
    <div className="sticky top-0 z-40">
      {announcement && !bannerDismissed && (
        <div className="flex h-8 items-center justify-between gap-3 bg-[#14171A] px-4 text-[11px] font-medium tracking-wide text-[#F5F6F4] sm:px-6">
          <p className="truncate sm:mx-auto">{announcement}</p>
          <button
            type="button"
            onClick={() => setBannerDismissed(true)}
            aria-label="Cerrar aviso"
            className="shrink-0 p-0.5 text-[#CBD2D6] transition-colors hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      <header className="border-b border-[#DCE0DC] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:h-16 sm:gap-8 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => handleLink('inicio')}
            className="shrink-0 cursor-pointer whitespace-nowrap text-left font-bold tracking-[0.14em] text-[#14171A] text-[15px] sm:text-base"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {brandName}
          </button>

          {/* Zone 2: Concise single-line nav links (desktop) */}
          <nav
            aria-label="Navegación de tienda"
            className="hidden items-center gap-7 text-sm font-medium text-[#5A626A] md:flex"
          >
            <button
              type="button"
              onClick={() => handleLink('coleccion')}
              className="shrink-0 cursor-pointer whitespace-nowrap transition-colors hover:text-[#14171A]"
            >
              Colección
            </button>
            <button
              type="button"
              onClick={() => handleLink('filosofia')}
              className="shrink-0 cursor-pointer whitespace-nowrap transition-colors hover:text-[#14171A]"
            >
              Filosofía
            </button>
            <button
              type="button"
              onClick={handleOpenSearch}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap transition-colors hover:text-[#14171A]"
            >
              <Search className="h-3.5 w-3.5" />
              Buscar
            </button>
            <button
              type="button"
              onClick={onExitToNexo}
              className="shrink-0 cursor-pointer whitespace-nowrap transition-colors hover:text-[#14171A]"
            >
              Salir a NEXO
            </button>
          </nav>

          {/* Zone 3: Single primary action (bag) + compact mobile menu trigger */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleOpenSearch}
              aria-label="Buscar productos"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[#14171A] transition-colors hover:bg-[#ECEEEB] md:hidden"
            >
              <Search className="h-[18px] w-[18px]" />
            </button>
            <button
              type="button"
              onClick={onOpenCart}
              data-testid="vs-open-cart"
              className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-md bg-[#1C4532] px-3.5 text-xs font-semibold tracking-wide text-white transition-colors hover:bg-[#143324] sm:h-10 sm:px-4 sm:text-[13px]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Bolsa</span>
              <span className="tabular-nums">({cartCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Menú"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-[#14171A] transition-colors hover:bg-[#ECEEEB] md:hidden"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <div className="border-t border-[#DCE0DC] bg-[#F5F6F4] px-4 py-3 sm:px-6 lg:px-8">
            <div className="mx-auto flex max-w-2xl items-center gap-2 rounded-md border border-[#CFD5CF] bg-white px-3 py-2 focus-within:border-[#1C4532]">
              <Search className="h-4 w-4 shrink-0 text-[#5A626A]" />
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  onNavigateSection('coleccion');
                }}
                placeholder="Buscar por nombre, material o categoría..."
                className="w-full bg-transparent text-sm text-[#14171A] placeholder:text-[#7A828A] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="shrink-0 cursor-pointer text-xs font-medium text-[#5A626A] hover:text-[#14171A]"
                >
                  Limpiar
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Cerrar búsqueda"
                className="shrink-0 cursor-pointer p-0.5 text-[#5A626A] hover:text-[#14171A]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Menú móvil"
            className="border-t border-[#DCE0DC] bg-white px-4 py-3 md:hidden"
          >
            <div className="flex flex-col divide-y divide-[#ECEEEB] text-sm font-medium text-[#14171A]">
              <button
                type="button"
                onClick={() => handleLink('inicio')}
                className="cursor-pointer py-3 text-left"
              >
                Inicio
              </button>
              <button
                type="button"
                onClick={() => handleLink('coleccion')}
                className="cursor-pointer py-3 text-left"
              >
                Colección completa
              </button>
              <button
                type="button"
                onClick={() => handleLink('filosofia')}
                className="cursor-pointer py-3 text-left"
              >
                Filosofía de tienda
              </button>
              <button
                type="button"
                onClick={onExitToNexo}
                className="cursor-pointer py-3 text-left text-[#5A626A]"
              >
                Salir a NEXO DIGITAL
              </button>
            </div>
          </nav>
        )}
      </header>
    </div>
  );
};
