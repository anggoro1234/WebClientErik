import React, { useLayoutEffect, useRef } from 'react';
import { gsap, prefersReducedMotion } from '../../lib/smoothScroll';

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
          ease: 'power3.out',
          stagger: 0.22,
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            end: 'top 58%',
            scrub: 0.4,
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
