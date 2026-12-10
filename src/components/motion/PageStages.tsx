import React, { useLayoutEffect, useRef } from 'react';
import { gsap, ScrollTrigger, prefersReducedMotion, registerNavTarget, scrubFor } from '../../lib/smoothScroll';
import { LetterSpans, MarkerWords } from './gsapText';
import profilePortrait from '../../assets/profile-portrait.webp';
import certFilm from '../../assets/cert-film.jpeg';
import certTelevision from '../../assets/cert-television.jpeg';
import certPhotography from '../../assets/cert-photography.jpeg';
import certGraphic from '../../assets/cert-graphic-design.jpeg';
import certK3 from '../../assets/cert-k3.jpeg';
import certSpeaking from '../../assets/cert-public-speaking.jpeg';

/*
 * Halaman judul antar-bagian, dikendalikan GSAP ScrollTrigger.
 *
 * Perbaikan utama dibanding versi lama:
 *  - Judul sudah mulai muncul SAAT halaman ini masih naik dari bawah layar,
 *    jadi tidak ada layar kosong yang harus di-scroll dulu.
 *  - Waktu "tertahan" (pin) dipangkas jadi sekitar 0,8 s.d. 1,2 tinggi layar
 *    (sebelumnya 1,3 s.d. 3,2) dan isi halaman langsung menyambung di bawahnya.
 *  - Klik menu navbar mendarat tepat saat judul sudah tersusun utuh.
 */

const GRID_DARK =
  'linear-gradient(to right, rgba(201,107,32,0.10) 1px, transparent 1px), linear-gradient(to bottom, rgba(201,107,32,0.10) 1px, transparent 1px)';
const GRID_LIGHT =
  'linear-gradient(to right, rgba(217,204,186,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(217,204,186,0.4) 1px, transparent 1px)';

interface TitleStageProps {
  navId: string;
  title: string;
  subtitle: string;
  theme: 'dark' | 'light';
  /** cara judul MASUK: drift (naik pelan & muncul), mask (huruf naik dari balik garis), fly (huruf terbang bergantian) */
  enter: 'drift' | 'mask' | 'fly';
  /** cara judul KELUAR: zoom-tilt (membesar sambil miring sampai membanjiri layar), zoom, mask-up, spread (huruf menyebar), lift */
  exit: 'zoom-tilt' | 'zoom' | 'mask-up' | 'spread' | 'lift';
  /** panjang pin, dalam kelipatan tinggi layar */
  pin?: number;
  /** posisi (0..1 dari pin) tempat menu navbar mendarat */
  focus?: number;
  /** warna banjir di akhir efek zoom */
  floodColor?: string;
  className?: string;
}

const TitleStage: React.FC<TitleStageProps> = ({
  navId,
  title,
  subtitle,
  theme,
  enter,
  exit,
  pin = 0.85,
  focus = 0.12,
  floodColor = '#ffffff',
  className = '',
}) => {
  const rootRef = useRef<HTMLElement | null>(null);
  const blockRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const lineRef = useRef<HTMLDivElement | null>(null);
  const subRef = useRef<HTMLParagraphElement | null>(null);
  const subWrapRef = useRef<HTMLDivElement | null>(null);
  const hintRef = useRef<HTMLDivElement | null>(null);
  const floodRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const block = blockRef.current;
    const inner = innerRef.current;
    if (!root || !block || !inner) return;

    if (prefersReducedMotion()) {
      root.style.height = 'auto';
      root.style.minHeight = '55svh';
      return;
    }

    let unregister: (() => void) | undefined;

    const ctx = gsap.context(() => {
      const chars = block.querySelectorAll('[data-char]');
      const charsOut = block.querySelectorAll('[data-char-out]');
      const line = lineRef.current;
      const sub = subRef.current;
      const subWrap = subWrapRef.current;
      const hint = hintRef.current;
      const flood = floodRef.current;

      gsap.set(line, { scaleX: 0 });
      gsap.set(sub, { opacity: 0, y: 14 });
      gsap.set(inner, { transformOrigin: '50% 55%' });
      if (flood) gsap.set(flood, { opacity: 0 });

      /*
       * Prinsip kehalusan (supaya tidak "kaku" saat di-scroll):
       *  - Animasi yang ditautkan ke scroll memakai ease lembut (sine/power1/power2). Ease tajam seperti
       *    expo/back/elastic membuat gerakan habis dalam beberapa piksel scroll lalu diam.
       *  - Hanya transform dan opacity. Tidak ada filter: blur() pada huruf raksasa (mahal digambar ulang).
       *  - Tidak ada will-change: transform pada teks yang membesar, supaya huruf tetap tajam.
       *  - Animasi MASUK dan KELUAR memakai lapisan elemen berbeda, jadi tidak pernah berebut properti.
       */

      /* 1) MASUK: berjalan selagi halaman masih naik ke layar (belum di-pin) */
      const tlIn = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root,
          start: 'top 82%',
          end: 'top -5%',
          scrub: scrubFor(),
        },
      });

      if (enter === 'drift') {
        // Judul tiba pelan dari bawah sambil muncul (judul utuh sejak awal, seperti di referensi).
        gsap.set(block, { opacity: 0, y: 70, scale: 0.97 });
        tlIn
          .to(block, { opacity: 1, y: 0, scale: 1, ease: 'power2.out', duration: 1.6 }, 0)
          .to(line, { scaleX: 1, ease: 'power2.out', duration: 1.1 }, 1.3)
          .to(sub, { opacity: 1, y: 0, ease: 'power2.out', duration: 1 }, 1.5);
      } else if (enter === 'mask') {
        // Huruf naik dari balik garis yang memotongnya (masked reveal).
        gsap.set(chars, { yPercent: 118 });
        tlIn
          .to(chars, { yPercent: 0, ease: 'power3.out', duration: 1.6, stagger: { each: 0.08 } }, 0)
          .to(line, { scaleX: 1, ease: 'power2.out', duration: 1.1 }, 1.7)
          .to(sub, { opacity: 1, y: 0, ease: 'power2.out', duration: 1 }, 1.9);
      } else {
        // Huruf datang dari kiri dan kanan bergantian sambil muncul.
        gsap.set(chars, {
          opacity: 0,
          xPercent: (i: number) => (i % 2 === 0 ? -110 : 110),
          yPercent: (i: number) => (i % 2 === 0 ? -14 : 14),
        });
        tlIn
          .to(
            chars,
            { opacity: 1, xPercent: 0, yPercent: 0, ease: 'power2.out', duration: 1.8, stagger: { each: 0.08, from: 'center' } },
            0,
          )
          .to(line, { scaleX: 1, ease: 'power2.out', duration: 1.2 }, 1.9)
          .to(sub, { opacity: 1, y: 0, ease: 'power2.out', duration: 1 }, 2.1);
      }

      /* 2) TAHAN + KELUAR: halaman menempel sebentar lalu judul pergi */
      const tlOut = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: () => `+=${Math.round(window.innerHeight * pin)}`,
          pin: true,
          pinSpacing: true,
          scrub: scrubFor(),
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      if (hint) tlOut.to(hint, { opacity: 0, duration: 0.15 }, 0.02);

      if (exit === 'zoom-tilt') {
        // Konsep referensi: judul naik pelan, lalu membesar dengan percepatan sambil miring
        // sampai hurufnya memenuhi layar dan berganti jadi halaman berikutnya.
        tlOut
          .to(inner, { y: () => -window.innerHeight * 0.05, duration: 0.4 }, 0)
          .to(inner, { scale: 40, ease: 'power3.in', duration: 0.6 }, 0.4)
          .to(inner, { rotation: -4, ease: 'power1.inOut', duration: 0.6 }, 0.4)
          .to(subWrap, { opacity: 0, duration: 0.18 }, 0.4)
          .to(flood, { opacity: 1, ease: 'power1.in', duration: 0.3 }, 0.7)
          .to(inner, { opacity: 0, duration: 0.1 }, 0.92);
      } else if (exit === 'zoom') {
        tlOut
          .to(inner, { scale: 16, ease: 'power3.in', duration: 0.62 }, 0.38)
          .to(subWrap, { opacity: 0, duration: 0.2 }, 0.38)
          .to(flood, { opacity: 1, ease: 'power2.in', duration: 0.34 }, 0.66)
          .to(inner, { opacity: 0, duration: 0.12 }, 0.88);
      } else if (exit === 'mask-up') {
        // Huruf naik keluar lewat garis pemotong, bergiliran.
        tlOut
          .to(charsOut, { yPercent: -118, ease: 'power2.in', duration: 0.6, stagger: { each: 0.05 } }, 0.4)
          .to([line, subWrap], { opacity: 0, duration: 0.3 }, 0.4);
      } else if (exit === 'spread') {
        // Huruf menyebar ke kiri dan kanan dari tengah sambil memudar.
        tlOut
          .to(
            charsOut,
            {
              xPercent: (i: number, _t: Element, all: Element[]) => (i - (all.length - 1) / 2) * 70,
              opacity: 0,
              ease: 'power2.in',
              duration: 0.6,
              stagger: { each: 0.03, from: 'center' },
            },
            0.4,
          )
          .to([line, subWrap], { opacity: 0, duration: 0.3 }, 0.4);
      } else {
        tlOut.to(inner, { y: () => -window.innerHeight * 0.2, scale: 0.92, opacity: 0, ease: 'power2.in', duration: 0.55 }, 0.45);
      }

      const st = tlOut.scrollTrigger;
      if (st) {
        unregister = registerNavTarget(navId, () => st.start + (st.end - st.start) * focus);
      }
    }, root);

    return () => {
      unregister?.();
      ctx.revert();
    };
  }, [navId, exit, pin, focus]);

  const isDark = theme === 'dark';

  return (
    <section
      ref={rootRef}
      aria-label={title}
      className={`relative h-[100svh] w-full overflow-hidden bg-[var(--color-bg-primary)] ${className}`}
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 ${isDark ? 'opacity-[0.1]' : 'opacity-[0.08]'}`}
        style={{
          backgroundImage: isDark ? GRID_DARK : GRID_LIGHT,
          backgroundSize: '48px 48px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(201,107,32,0.05), transparent 70%)',
        }}
      />

      <div className="absolute inset-0 flex items-center justify-center px-6">
        <div ref={blockRef} className="text-center">
          <div ref={innerRef}>
          <h2
            aria-label={title}
            className="font-display-wide text-[clamp(3.2rem,13vw,11.5rem)] leading-[1.02] uppercase text-[var(--color-navy-primary)]"
          >
            <LetterSpans text={title} mask={enter === 'mask'} />
          </h2>
          <div
            ref={lineRef}
            className="mx-auto mt-6 h-[3px] w-44 origin-center rounded-full bg-gradient-to-r from-[var(--color-orange-primary)] via-[var(--color-gold)] to-[var(--color-gold)]"
          />
          <div ref={subWrapRef}>
            <p
              ref={subRef}
              className="font-mono-tech mt-5 text-xs tracking-[0.32em] uppercase text-[var(--color-orange-primary)]"
            >
              {subtitle}
            </p>
          </div>
          </div>
        </div>
      </div>

      <div
        ref={hintRef}
        aria-hidden="true"
        className="absolute inset-x-0 bottom-8 flex flex-col items-center gap-2 text-[10px] tracking-[0.3em] text-[var(--color-text-muted)] uppercase"
      >
        <span>Scroll</span>
        <span className="stage-hint-line block h-8 w-px bg-gradient-to-b from-[var(--color-gold)] to-transparent" />
      </div>

      {(exit === 'zoom' || exit === 'zoom-tilt') && (
        <div
          ref={floodRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ backgroundColor: floodColor }}
        />
      )}
    </section>
  );
};

/* -------------------------------------------------------------------------- */
/*  Empat halaman judul                                                       */
/* -------------------------------------------------------------------------- */
export const AboutTitleStage: React.FC = () => (
  <TitleStage
    navId="about"
    title="About Me"
    subtitle="Profile & Background"
    theme="dark"
    enter="drift"
    exit="zoom-tilt"
    pin={1.2}
    focus={0.05}
    floodColor="var(--color-bg-primary)"
  />
);

export const ExperienceZoomStage: React.FC = () => (
  <TitleStage
    navId="experience"
    title="Experience"
    subtitle="Professional Journey"
    theme="light"
    enter="mask"
    exit="mask-up"
    pin={0.8}
  />
);

export const CertificatesZoomStage: React.FC = () => (
  <TitleStage
    navId="certificates"
    title="Certificates"
    subtitle="Professional Certifications"
    theme="dark"
    enter="fly"
    exit="spread"
    pin={0.9}
    focus={0.1}
  />
);

/* -------------------------------------------------------------------------- */
/*  Contact: foto terbang berhamburan, lalu judul muncul per kata             */
/* -------------------------------------------------------------------------- */
interface PolaroidConfig {
  src: string;
  /** posisi awal / tengah / akhir dalam vw & vh dari titik tengah layar */
  sx: number;
  sy: number;
  mx: number;
  my: number;
  ex: number;
  ey: number;
  r0: number;
  r1: number;
  r2: number;
}

const POLAROIDS: PolaroidConfig[] = [
  { src: profilePortrait, sx: -85, sy: -45, mx: -27, my: -12, ex: -95, ey: -75, r0: -28, r1: -9, r2: -45 },
  { src: certFilm, sx: 85, sy: -55, mx: 25, my: -20, ex: 100, ey: -85, r0: 32, r1: 8, r2: 55 },
  { src: certTelevision, sx: -95, sy: 45, mx: -35, my: 18, ex: -105, ey: 85, r0: -20, r1: -5, r2: -40 },
  { src: certPhotography, sx: 95, sy: 55, mx: 31, my: 22, ex: 105, ey: 95, r0: 26, r1: 11, r2: 50 },
  { src: certGraphic, sx: 5, sy: -100, mx: -5, my: -28, ex: 10, ey: -115, r0: 14, r1: -3, r2: 30 },
  { src: certK3, sx: -15, sy: 100, mx: 8, my: 28, ex: -12, ey: 115, r0: -16, r1: 4, r2: -30 },
  { src: certSpeaking, sx: 110, sy: 5, mx: 42, my: 2, ex: 125, ey: 8, r0: 22, r1: 6, r2: 42 },
];

export const ContactScatterStage: React.FC = () => {
  const rootRef = useRef<HTMLElement | null>(null);
  const titleRef = useRef<HTMLDivElement | null>(null);
  const lineRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const flyRefs = useRef<(HTMLDivElement | null)[]>([]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const title = titleRef.current;
    if (!root || !title) return;

    if (prefersReducedMotion()) {
      root.style.height = 'auto';
      root.style.minHeight = '45svh';
      return;
    }

    let unregister: (() => void) | undefined;

    const ctx = gsap.context(() => {
      const cards = cardRefs.current.filter((c): c is HTMLDivElement => c !== null);
      const flies = flyRefs.current.filter((c): c is HTMLDivElement => c !== null);
      const words = title.querySelectorAll('[data-word]');
      const bars = title.querySelectorAll('[data-bar]');
      const vw = (n: number) => () => (n * window.innerWidth) / 100;
      const vh = (n: number) => () => (n * window.innerHeight) / 100;

      gsap.set(words, { opacity: 0 });
      gsap.set(bars, { scaleX: 0, transformOrigin: 'left center' });
      gsap.set(lineRef.current, { scaleX: 0 });
      // Lapisan "fly" memegang posisi MASUK, lapisan "card" memegang gerak KELUAR (offset relatif).
      // Dua timeline tidak pernah menyentuh properti yang sama, jadi aman walau pengguna loncat via navbar.
      flies.forEach((fly, i) => {
        const c = POLAROIDS[i];
        gsap.set(fly, { x: vw(c.sx), y: vh(c.sy), rotate: c.r0, opacity: 0 });
      });

      /* 1) MASUK: foto terbang ke tengah selagi halaman naik ke layar */
      const tlIn = gsap.timeline({
        defaults: { ease: 'power2.out' },
        scrollTrigger: {
          trigger: root,
          start: 'top 85%',
          end: 'top 5%',
          scrub: scrubFor(),
          invalidateOnRefresh: true,
        },
      });
      flies.forEach((fly, i) => {
        const c = POLAROIDS[i];
        tlIn.to(fly, { x: vw(c.mx), y: vh(c.my), rotate: c.r1, opacity: 1, duration: 1 }, i * 0.05);
      });

      /* 2) TAHAN: melayang, terbang keluar, judul muncul per kata, lalu naik */
      const tlOut = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: () => `+=${Math.round(window.innerHeight * 1.45)}`,
          pin: true,
          pinSpacing: true,
          scrub: scrubFor(),
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      cards.forEach((card, i) => {
        const c = POLAROIDS[i];
        tlOut
          .to(card, { x: vw(1.5), y: vh(-2), rotate: 3, duration: 1.4 }, 0)
          .to(
            card,
            { x: vw(c.ex - c.mx), y: vh(c.ey - c.my), rotate: c.r2 - c.r1, ease: 'power2.in', duration: 3.2 },
            1.4,
          )
          .to(card, { opacity: 0, duration: 0.8 }, 3.8);
      });
      // MASUK (judul): balok warna menyapu tiap kata dari kiri, teks muncul di baliknya, balok keluar ke kanan
      bars.forEach((bar, i) => {
        const t = 3.4 + i * 0.55;
        tlOut
          .fromTo(bar, { scaleX: 0, transformOrigin: 'left center' }, { scaleX: 1, ease: 'power3.inOut', duration: 0.45 }, t)
          .set(words[i], { opacity: 1 }, t + 0.45)
          .set(bar, { transformOrigin: 'right center' }, t + 0.45)
          .to(bar, { scaleX: 0, ease: 'power3.inOut', duration: 0.45 }, t + 0.45);
      });
      tlOut.to(lineRef.current, { scaleX: 1, ease: 'power2.out', duration: 1 }, 5.6);

      // KELUAR (judul): kata naik keluar lewat garis pemotong satu per satu, lalu garis bawah memudar
      tlOut
        .to(words, { yPercent: -120, ease: 'power3.in', duration: 0.9, stagger: 0.3 }, 8.5)
        .to(lineRef.current, { opacity: 0, duration: 0.6 }, 8.7);

      const st = tlOut.scrollTrigger;
      if (st) {
        unregister = registerNavTarget('contact', () => st.start + (st.end - st.start) * 0.62);
      }
    }, root);

    return () => {
      unregister?.();
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={rootRef}
      aria-label="Get In Touch"
      className="relative h-[100svh] w-full overflow-hidden bg-[var(--color-bg-primary)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 55% 45% at 50% 50%, rgba(201,107,32,0.07), transparent 70%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(217,204,186,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(217,204,186,0.35) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      {POLAROIDS.map((cfg, i) => (
        <div
          key={i}
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{ zIndex: 10 + i }}
        >
          <div
            ref={(el) => {
              flyRefs.current[i] = el;
            }}
            className="opacity-0 will-change-transform"
          >
            <div
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              style={{ width: 'clamp(110px, 17vw, 230px)' }}
              className="rounded-sm bg-white p-1.5 pb-6 shadow-[0_22px_50px_-14px_rgba(73,68,63,0.28)] ring-1 ring-slate-900/5 will-change-transform sm:p-2 sm:pb-8"
            >
              <img
                src={cfg.src}
                alt=""
                loading="eager"
                decoding="async"
                draggable={false}
                className="aspect-[4/5] w-full object-cover object-top select-none"
              />
            </div>
          </div>
        </div>
      ))}

      <div className="absolute inset-0 z-30 flex items-center justify-center px-6">
        <div ref={titleRef} className="text-center will-change-transform">
          <h2
            aria-label="Get In Touch"
            className="font-display-wide text-[clamp(3rem,12vw,10rem)] leading-[1.02] text-[var(--color-navy-primary)] uppercase"
          >
            <MarkerWords text="Get In Touch" />
          </h2>
          <div
            ref={lineRef}
            className="mx-auto mt-6 h-[3px] w-44 origin-center rounded-full bg-gradient-to-r from-[var(--color-orange-primary)] via-[var(--color-gold)] to-[var(--color-gold)]"
          />
        </div>
      </div>
    </section>
  );
};

/* Dipakai App untuk membuat penanda menu aktif tetap sinkron setelah refresh. */
export const refreshStages = () => ScrollTrigger.refresh();
