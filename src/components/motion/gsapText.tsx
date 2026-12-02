import React, { useLayoutEffect, useRef } from 'react';
import { gsap, prefersReducedMotion, scrubFor } from '../../lib/smoothScroll';

/** Pecah teks jadi kata-kata untuk animasi 3D yang dramatis */
export const WordSpans: React.FC<{ text: string }> = ({ text }) => {
  const words = text.split(' ');
  return (
    <>
      {words.map((word, i) => (
        <React.Fragment key={`${word}-${i}`}>
          <span
            aria-hidden="true"
            className="inline-block align-bottom"
            style={{ perspective: '1000px' }}
          >
            <span data-word className="inline-block will-change-transform" style={{ transformStyle: 'preserve-3d' }}>
              {word}
            </span>
          </span>
          {i < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </>
  );
};

/**
 * Pecah teks jadi HURUF. Tiap huruf punya dua lapisan supaya animasi MASUK dan KELUAR
 * (dua timeline GSAP berbeda) tidak pernah menyentuh elemen yang sama:
 *   [data-char]     -> dipakai animasi masuk
 *   [data-char-out] -> dipakai animasi keluar
 * Dengan mask=true tiap kata menjadi "jendela" yang memotong huruf (efek huruf naik dari balik garis).
 */
export const LetterSpans: React.FC<{ text: string; mask?: boolean }> = ({ text, mask = false }) => {
  const words = text.split(' ');
  return (
    <>
      {words.map((word, i) => (
        <React.Fragment key={`${word}-${i}`}>
          <span
            aria-hidden="true"
            className="inline-block align-bottom"
            style={
              mask
                ? { overflow: 'hidden', paddingBlock: '0.14em', marginBlock: '-0.14em', paddingInline: '0.05em', marginInline: '-0.05em' }
                : undefined
            }
          >
            {Array.from(word).map((ch, j) => (
              <span key={j} data-char className="inline-block">
                <span data-char-out className="inline-block">
                  {ch}
                </span>
              </span>
            ))}
          </span>
          {i < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </>
  );
};

/**
 * Kata dengan "marker": sebuah balok warna menyapu kata dari kiri, teks muncul di baliknya,
 * lalu balok menyapu keluar ke kanan. Tiap kata punya [data-word] (teks) dan [data-bar] (balok).
 */
export const MarkerWords: React.FC<{ text: string }> = ({ text }) => {
  const words = text.split(' ');
  return (
    <>
      {words.map((word, i) => (
        <React.Fragment key={`${word}-${i}`}>
          <span
            aria-hidden="true"
            className="relative inline-block align-bottom overflow-hidden"
            style={{ paddingBlock: '0.1em', marginBlock: '-0.1em', paddingInline: '0.05em', marginInline: '-0.05em' }}
          >
            <span data-word className="inline-block will-change-transform">
              {word}
            </span>
            <span
              data-bar
              className="absolute inset-0 bg-gradient-to-r from-[var(--color-orange-primary)] to-[var(--color-gold)]"
              style={{ transform: 'scaleX(0)' }}
            />
          </span>
          {i < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </>
  );
};

interface WordHeadingProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3';
  className?: string;
  style?: React.CSSProperties;
  id?: string;
}

/*
 * Judul yang muncul PER KATA mengikuti scroll (GSAP ScrollTrigger, scrub).
 * Kata pertama naik dulu, lalu kata berikutnya; kalau pengguna scroll balik,
 * katanya ikut turun lagi. Tidak ada state React, jadi tidak ada re-render.
 */
export const WordHeading: React.FC<WordHeadingProps> = ({
  text,
  as: Tag = 'h2',
  className,
  style,
  id,
}) => {
  const ref = useRef<HTMLHeadingElement | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const words = el.querySelectorAll('[data-word]');
      gsap.fromTo(
        words,
        { yPercent: 118, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          ease: 'power2.out',
          stagger: 0.22,
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            end: 'top 58%',
            scrub: scrubFor(),
          },
        },
      );
    }, el);
    return () => ctx.revert();
  }, [text]);

  return (
    <Tag ref={ref} id={id} className={className} style={style} aria-label={text}>
      <WordSpans text={text} />
    </Tag>
  );
};
