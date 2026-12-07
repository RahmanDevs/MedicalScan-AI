import Lenis from 'lenis';
import { useEffect } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';

let activeLenis = null;

export function scrollToAnchor(hash) {
  if (!hash) return;
  const targetId = hash.startsWith('#') ? hash.slice(1) : hash;
  const element = document.getElementById(targetId);
  if (!element) return;

  if (activeLenis) {
    activeLenis.scrollTo(element, { offset: -88, duration: 0.8 });
    return;
  }

  element.scrollIntoView({ behavior: 'auto', block: 'start' });
}

export function scrollToTopImmediate() {
  if (activeLenis) {
    activeLenis.scrollTo(0, { immediate: true });
    return;
  }
  window.scrollTo({ top: 0, behavior: 'auto' });
}

export function useLenis(enabled = true) {
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!enabled || reducedMotion) {
      return undefined;
    }

    const lenis = new Lenis({
      lerp: 0.12,
      duration: 0.85,
      smoothWheel: true,
    });

    activeLenis = lenis;
    let rafId = 0;

    function raf(time) {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    }

    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (activeLenis === lenis) {
        activeLenis = null;
      }
      lenis.destroy();
    };
  }, [enabled, reducedMotion]);
}
