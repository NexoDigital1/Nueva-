import type { Variants } from 'motion/react';

export const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function createSectionRevealVariants(_prefersReducedMotion: boolean | null): {
  sectionContainer: Variants;
  headerContainer: Variants;
  staggerGrid: Variants;
  fadeUpItem: Variants;
  cardItem: Variants;
  subtleItem: Variants;
} {
  return {
    sectionContainer: {
      hidden: { opacity: 1 },
      visible: {
        opacity: 1,
        transition: {
          staggerChildren: 0.04,
          delayChildren: 0,
        },
      },
    },
    headerContainer: {
      hidden: { opacity: 1 },
      visible: {
        opacity: 1,
        transition: {
          staggerChildren: 0.04,
          delayChildren: 0,
        },
      },
    },
    staggerGrid: {
      hidden: { opacity: 1 },
      visible: {
        opacity: 1,
        transition: {
          staggerChildren: 0.04,
          delayChildren: 0,
        },
      },
    },
    fadeUpItem: {
      hidden: { opacity: 1, y: 0 },
      visible: {
        opacity: 1,
        y: 0,
        transition: {
          duration: 0.3,
          ease: EASE_OUT_EXPO,
        },
      },
    },
    cardItem: {
      hidden: { opacity: 1, y: 0, scale: 1 },
      visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
          duration: 0.35,
          ease: EASE_OUT_EXPO,
        },
      },
    },
    subtleItem: {
      hidden: { opacity: 1, y: 0 },
      visible: {
        opacity: 1,
        y: 0,
        transition: {
          duration: 0.28,
          ease: EASE_OUT_EXPO,
        },
      },
    },
  };
}
