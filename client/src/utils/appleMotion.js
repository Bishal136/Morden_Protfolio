/**
 * Apple-inspired heavy showcase motion primitives:
 * - Critically damped springs for interruptible transitions
 * - Showcase spring presets for continuous scroll-linked transforms
 * - Blur-materialize, 3D card depth, and converging Bento choreography
 */

export const APPLE_EASE = [0.22, 1, 0.36, 1];

export const APPLE_SPRING = {
  type: 'spring',
  bounce: 0,
  visualDuration: 0.52,
};

export const APPLE_SPRING_SNAPPY = {
  type: 'spring',
  bounce: 0,
  visualDuration: 0.28,
};

export const APPLE_SPRING_SHOWCASE = {
  stiffness: 120,
  damping: 26,
  mass: 0.9,
};

export const APPLE_VIEWPORT = {
  once: true,
  amount: 0.14,
};

export const fadeUpItem = (delay = 0) => ({
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      ...APPLE_SPRING,
      delay,
    },
  },
});

export const heroMaskReveal = (delay = 0) => ({
  hidden: {
    opacity: 0,
    y: 18,
    filter: 'blur(4px)',
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.48,
      ease: APPLE_EASE,
      delay,
    },
  },
});

export const cardDepthReveal = (delay = 0) => ({
  hidden: {
    opacity: 0,
    y: 36,
    scale: 0.93,
    rotateX: 10,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    rotateX: 0,
    transition: {
      type: 'spring',
      stiffness: 170,
      damping: 24,
      delay,
    },
  },
});

export const bentoSlideReveal = (direction = 0, delay = 0) => ({
  hidden: {
    opacity: 0,
    x: direction * 24,
    y: 34,
    scale: 0.94,
  },
  visible: {
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 155,
      damping: 25,
      delay,
    },
  },
});

export const staggerGrid = (staggerChildren = 0.06, delayChildren = 0.04) => ({
  hidden: {},
  visible: {
    transition: {
      staggerChildren,
      delayChildren,
    },
  },
});
