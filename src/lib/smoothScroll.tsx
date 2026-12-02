import React, { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

/* -------------------------------------------------------------------------- */
/*  Lenis + GSAP ScrollTrigger dalam satu "detak" (ticker) yang sama          */
/* -------------------------------------------------------------------------- */
let lenis: Lenis | null = null;

export const getLenis = () => lenis;

/**
 * Nilai `scrub` untuk semua animasi yang ditautkan ke scroll.
 * Di desktop Lenis sudah menghaluskan scroll, jadi scrub dibuat `true` (langsung mengikuti)
 * supaya tidak ada dua lapis kelambatan yang menumpuk. Di layar sentuh (scroll bawaan browser,
 * tanpa Lenis) diberi sedikit peredam supaya gerakan tidak patah-patah.
 */
export const scrubFor = (): boolean | number =>
  typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches ? 0.5 : true;

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/* -------------------------------------------------------------------------- */
/*  Registri tujuan navbar                                                    */
/*  Tiap halaman animasi mendaftarkan fungsi yang mengembalikan posisi scroll */
/*  saat judulnya SUDAH tersusun utuh, jadi klik menu mendarat di sana.       */
/* -------------------------------------------------------------------------- */
const navTargets = new Map<string, () => number>();

export const registerNavTarget = (id: string, resolve: () => number) => {
  navTargets.set(id, resolve);
  return () => {
    if (navTargets.get(id) === resolve) navTargets.delete(id);
  };
};

const elementTop = (el: Element) => el.getBoundingClientRect().top + window.scrollY;

export const scrollToY = (y: number, opts?: { immediate?: boolean }) => {
  const target = Math.max(0, Math.round(y));
  if (opts?.immediate || prefersReducedMotion()) {
    if (lenis) lenis.scrollTo(target, { immediate: true });
    else window.scrollTo({ top: target });
    return;
  }
  if (lenis) {
    const distance = Math.abs(target - window.scrollY);
    // Lompatan jauh sedikit lebih lama, tetapi tidak pernah terasa "menyeret".
    const duration = Math.min(2.4, Math.max(0.9, 0.7 + distance / 4200));
    lenis.scrollTo(target, { duration, easing: distance > 1800 ? easeInOutCubic : easeOutQuart });
  } else {
    window.scrollTo({ top: target, behavior: 'smooth' });
  }
};

export const scrollToNav = (id: string) => {
  if (id === 'home') {
    scrollToY(0);
    return;
  }
  const resolve = navTargets.get(id);
  if (resolve) {
    scrollToY(resolve());
    return;
  }
  const el = document.getElementById(id);
  if (el) scrollToY(elementTop(el));
};

export const scrollToElement = (el: Element | null, offset = 0) => {
  if (!el) return;
  scrollToY(elementTop(el) + offset);
};

/* -------------------------------------------------------------------------- */
/*  Provider                                                                  */
/* -------------------------------------------------------------------------- */
export const SmoothScroll: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

    const reduce = prefersReducedMotion();
    let tick: ((time: number) => void) | null = null;

    if (!reduce) {
      // lerp = scroll "mengejar" posisi tujuan sedikit demi sedikit tiap frame (inersia halus).
      // Cara ini lebih lembut dibanding duration + easing eksponensial yang terasa seperti "tersentak".
      lenis = new Lenis({
        lerp: 0.085,
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1.4,
        anchors: false,
      });
      lenis.on('scroll', ScrollTrigger.update);
      tick = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    // Hitung ulang posisi pin setelah font dan gambar selesai dimuat.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    document.fonts?.ready.then(refresh).catch(() => undefined);
    const late = window.setTimeout(refresh, 600);

    return () => {
      window.clearTimeout(late);
      window.removeEventListener('load', refresh);
      if (tick) gsap.ticker.remove(tick);
      lenis?.destroy();
      lenis = null;
    };
  }, []);

  return <>{children}</>;
};
