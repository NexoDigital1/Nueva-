import React, { useId, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { DemoCatalogItem } from '../types/nexo.ts';

interface CatalogItemTooltipProps {
  item: DemoCatalogItem;
  children: React.ReactNode;
  placement?: 'top' | 'bottom';
  className?: string;
}

export const CatalogItemTooltip: React.FC<CatalogItemTooltipProps> = ({
  item,
  children,
  placement = 'top',
  className = '',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [isVisible, setIsVisible] = useState(false);
  const tooltipId = useId();

  const snappyText =
    item.sellingPointTooltip ||
    item.durationOrSpec ||
    item.description;

  const badgeText = item.durationOrSpec || item.availability;

  return (
    <div
      className={`relative ${className}`}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
      onFocus={() => setIsVisible(true)}
      onBlur={() => setIsVisible(false)}
      aria-describedby={isVisible ? tooltipId : undefined}
    >
      {children}

      <AnimatePresence>
        {isVisible && snappyText && (
          <motion.div
            id={tooltipId}
            role="tooltip"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    y: placement === 'top' ? 6 : -6,
                    scale: 0.97,
                  }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    y: placement === 'top' ? 4 : -4,
                    scale: 0.97,
                  }
            }
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className={`pointer-events-none absolute left-2 right-2 z-30 ${
              placement === 'top'
                ? 'bottom-full mb-2'
                : 'top-full mt-2'
            }`}
          >
            <div className="rounded-xl bg-[#0A0F1D]/95 backdrop-blur-md text-white p-3 border border-cyan-400/35 shadow-xl space-y-1">
              <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                <span className="inline-flex items-center gap-1 font-semibold text-cyan-300">
                  <Sparkles className="h-3 w-3 shrink-0" />
                  <span>PUNTO CLAVE EN MEXICALI</span>
                </span>
                {badgeText && (
                  <span className="text-emerald-300 truncate max-w-[140px]">
                    {badgeText}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-100 leading-snug font-medium">
                {snappyText}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
