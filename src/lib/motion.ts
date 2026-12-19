import type { Transition } from "motion/react";

/**
 * Signature editorial ease: fast start, calm deliberate settle.
 * Tweak these numbers to change the feel of the entire store.
 */
export const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export const TRANSITION_SNAPPY: Transition = {
  duration: 0.22,
  ease: EDITORIAL_EASE,
};

export const TRANSITION_PANEL: Transition = {
  duration: 0.32,
  ease: EDITORIAL_EASE,
};

/** Subtle tactile press feedback for primary buttons */
export const TAP_PRESS = { scale: 0.985 };

/** Calm grid entrance — short vertical settle, no exaggerated bounce */
export const CARD_REVEAL = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
};
