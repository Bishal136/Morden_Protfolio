import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';

let activeLenis = null;

/**
 * Smoothly scrolls to a CSS selector, DOM element, or numeric Y position
 * using Lenis exponential deceleration when active.
 */
export function smoothScrollTo(target, offset = -84) {
  if (typeof window === 'undefined') return;

  const prefersReduced =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (activeLenis && !prefersReduced) {
    activeLenis.scrollTo(target, {
      offset,
      duration: 1.15,
      easing: (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t)),
    });
    return;
  }

  if (typeof target === 'string') {
    const el = document.querySelector(target);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({
        top: Math.max(0, top),
        behavior: prefersReduced ? 'auto' : 'smooth',
      });
    }
  } else if (typeof target === 'number') {
    window.scrollTo({
      top: Math.max(0, target),
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
  }
}

/**
 * Initializes Lenis inertial wheel scrolling across public views
 * while honoring user reduced-motion preferences and resetting on navigation.
 */
export function useSmoothScroll() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mediaQuery.matches) {
      return undefined;
    }

    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.2,
    });

    activeLenis = lenis;

    return () => {
      if (activeLenis === lenis) {
        activeLenis = null;
      }
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    if (hash) {
      const timer = window.setTimeout(() => smoothScrollTo(hash, -84), 60);
      return () => window.clearTimeout(timer);
    }

    if (activeLenis) {
      activeLenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
    return undefined;
  }, [pathname, hash]);
}
