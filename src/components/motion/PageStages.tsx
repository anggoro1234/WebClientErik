import React, { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import profilePortrait from '../../assets/profile-portrait.webp';
import certFilm from '../../assets/cert-film.jpeg';
import certTelevision from '../../assets/cert-television.jpeg';
import certPhotography from '../../assets/cert-photography.jpeg';
import certGraphic from '../../assets/cert-graphic-design.jpeg';
import certK3 from '../../assets/cert-k3.jpeg';
import certSpeaking from '../../assets/cert-public-speaking.jpeg';

/*
 * Tiga "halaman transisi" yang menempel (sticky) di layar sambil di-scroll,
 * terinspirasi dari video referensi:
 *   1. AboutTitleStage        — judul raksasa tertahan, lalu mengecil naik
 *   2. CertificatesZoomStage  — tulisan membesar sampai membanjiri layar
 *   3. ContactScatterStage    — foto-foto terbang berhamburan lalu judul muncul
 *
 * Semuanya dikendalikan langsung oleh posisi scroll (tanpa re-render React).
 */

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Progres scroll 0..1 untuk satu stage, diperhalus pakai spring (terasa "licin"). */
const useStageProgress = () => {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  });
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    mass: 0.35,
    restDelta: 0.0005,
  });
  return { ref, progress };
};

const toBlur = (v: number) => `blur(${v.toFixed(2)}px)`;

/* -------------------------------------------------------------------------- */
/*  1. HOME → ABOUT : judul tertahan, mengecil & naik                         */
/* -------------------------------------------------------------------------- */
export const AboutTitleStage: React.FC = () => {
  const reduce = useReducedMotion();
  const { ref, progress } = useStageProgress();

  const opacity = useTransform(progress, [0, 0.2, 0.85, 1], [0, 1, 1, 0]);
  const scale = useTransform(progress, [0, 0.28, 0.6, 1], [1.55, 1, 1, 0.9]);
  const y = useTransform(progress, [0.6, 1], ['0vh', '-20vh']);
  const blur = useTransform(progress, [0, 0.24], [16, 0]);
  const filter = useTransform(blur, toBlur);
  const tracking = useTransform(progress, [0, 0.3], ['0.4em', '0.02em']);
  const lineScale = useTransform(progress, [0.22, 0.5], [0, 1]);
  const subOpacity = useTransform(progress, [0.3, 0.5, 0.85, 1], [0, 1, 1, 0]);
  const hintOpacity = useTransform(progress, [0, 0.15], [1, 0]);

  if (reduce) return null;

  return (
    <div ref={ref} aria-hidden="true" className="relative h-[130vh] bg-[#0F172A]">
      <div id="about" className="sticky top-0 flex h-[100svh] items-center justify-center overflow-hidden bg-[#0F172A]">
        {/* grid arsitektur + cahaya amber, senada dengan mode Full Bio */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(245,158,11,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,158,11,0.5) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(234,88,12,0.18), transparent 70%)',
          }}
        />

        <motion.div
          style={{ opacity, scale, y, filter }}
          className="relative px-6 text-center will-change-transform"
        >
          <motion.h2
            style={{ letterSpacing: tracking }}
            className="font-display-wide text-[clamp(3.4rem,14vw,12rem)] leading-none text-white uppercase"
          >
            About Me
          </motion.h2>
          <motion.div
            style={{ scaleX: lineScale }}
            className="mx-auto mt-6 h-[3px] w-44 origin-center rounded-full bg-gradient-to-r from-[#EA580C] via-[#F59E0B] to-amber-300"
          />
          <motion.p
            style={{ opacity: subOpacity }}
            className="font-mono-tech mt-5 text-xs tracking-[0.32em] text-amber-400 uppercase"
          >
            Profile &amp; Background
          </motion.p>
        </motion.div>

        <motion.div
          style={{ opacity: hintOpacity }}
          className="absolute inset-x-0 bottom-8 flex flex-col items-center gap-2 text-[10px] tracking-[0.3em] text-slate-400 uppercase"
        >
          <span>Scroll</span>
          <motion.span
            className="block h-8 w-px bg-gradient-to-b from-amber-400 to-transparent"
            animate={{ scaleY: [0.3, 1, 0.3], originY: 0 }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        </motion.div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  2. → CERTIFICATES : tulisan membesar sampai membanjiri layar              */
/* -------------------------------------------------------------------------- */
export const CertificatesZoomStage: React.FC = () => {
  const reduce = useReducedMotion();
  const { ref, progress } = useStageProgress();

  // Zoom eksponensial (terasa makin cepat), 1x → 90x
  const scale = useTransform(progress, (v) => {
    const t = clamp01((v - 0.18) / 0.68);
    const eased = t * t * (3 - 2 * t);
    return Math.pow(90, eased);
  });
  const textOpacity = useTransform(progress, [0, 0.08], [0, 1]);
  const tracking = useTransform(progress, [0, 0.05], ['0.02em', '0.02em']);
  const subOpacity = useTransform(progress, [0.08, 0.2, 0.4, 0.55], [0, 1, 1, 0]);
  const flood = useTransform(progress, [0.62, 0.9], [0, 1]);

  if (reduce) return null;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="relative h-[180vh] overflow-clip rounded-t-[3rem] bg-[#0F172A]"
    >
      <div id="certificates" className="sticky top-0 h-[100svh] overflow-hidden bg-[#0F172A]">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.1]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(245,158,11,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,158,11,0.5) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />

        {/* SVG supaya huruf tetap tajam walau diperbesar puluhan kali */}
        <svg
          viewBox="0 0 1600 600"
          preserveAspectRatio="xMidYMid meet"
          className="absolute inset-0 h-full w-full"
        >
          <motion.g style={{ scale, originX: 0.5, originY: 0.56 }}>
            <motion.text
              x="800"
              y="350"
              textAnchor="middle"
              fill="#ffffff"
              fontFamily="Oswald, sans-serif"
              fontWeight={700}
              fontSize={190}
              style={{ opacity: textOpacity, letterSpacing: tracking }}
            >
              CERTIFICATES
            </motion.text>
          </motion.g>
        </svg>

        <motion.p
          style={{ opacity: subOpacity }}
          className="font-mono-tech absolute inset-x-0 bottom-[22%] text-center text-xs tracking-[0.32em] text-amber-400 uppercase"
        >
          Professional Certifications
        </motion.p>

        {/* banjir putih → menyatu dengan halaman sertifikat di bawahnya */}
        <motion.div style={{ opacity: flood }} className="absolute inset-0 bg-white" />
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  3. → CONTACT : foto terbang berhamburan, lalu judul muncul                */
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

const Polaroid: React.FC<{ cfg: PolaroidConfig; progress: MotionValue<number>; index: number }> = ({
  cfg,
  progress,
  index,
}) => {
  // 0 → 0.38 terbang masuk | 0.38 → 0.5 melayang | 0.5 → 0.7 terbang keluar
  const stops = [0, 0.38, 0.5, 0.7];
  const x = useTransform(progress, stops, [`${cfg.sx}vw`, `${cfg.mx}vw`, `${cfg.mx + 1.5}vw`, `${cfg.ex}vw`]);
  const y = useTransform(progress, stops, [`${cfg.sy}vh`, `${cfg.my}vh`, `${cfg.my - 2}vh`, `${cfg.ey}vh`]);
  const rotate = useTransform(progress, stops, [cfg.r0, cfg.r1, cfg.r1 + 3, cfg.r2]);
  const opacity = useTransform(progress, [0, 0.06, 0.62, 0.7], [0, 1, 1, 0]);

  return (
    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" style={{ zIndex: 10 + index }}>
      <motion.div
        style={{ x, y, rotate, opacity, width: 'clamp(110px, 17vw, 230px)' }}
        className="rounded-sm bg-white p-1.5 pb-6 shadow-[0_22px_50px_-14px_rgba(15,23,42,0.45)] ring-1 ring-slate-900/5 sm:p-2 sm:pb-8"
      >
        <img
          src={cfg.src}
          alt=""
          loading="lazy"
          draggable={false}
          className="aspect-[4/5] w-full object-cover object-top select-none"
        />
      </motion.div>
    </div>
  );
};

export const ContactScatterStage: React.FC = () => {
  const reduce = useReducedMotion();
  const { ref, progress } = useStageProgress();

  const titleOpacity = useTransform(progress, [0.6, 0.76, 0.9, 1], [0, 1, 1, 0]);
  const titleScale = useTransform(progress, [0.6, 0.78, 0.86, 1], [0.7, 1, 1, 0.45]);
  const titleY = useTransform(progress, [0.84, 1], ['0vh', '-34vh']);
  const titleBlur = useTransform(progress, [0.6, 0.76], [14, 0]);
  const titleFilter = useTransform(titleBlur, toBlur);
  const tracking = useTransform(progress, [0.6, 0.8], ['0.3em', '0.02em']);
  const lineScale = useTransform(progress, [0.74, 0.88], [0, 1]);

  if (reduce) return null;

  return (
    <div ref={ref} aria-hidden="true" className="relative h-[320vh] bg-white">
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-white">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 55% 45% at 50% 50%, rgba(245,158,11,0.10), transparent 70%)',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(234,88,12,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(234,88,12,0.05) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />

        {POLAROIDS.map((cfg, i) => (
          <Polaroid key={i} cfg={cfg} progress={progress} index={i} />
        ))}

        <motion.div
          style={{ opacity: titleOpacity, scale: titleScale, y: titleY, filter: titleFilter }}
          className="absolute inset-0 z-30 flex flex-col items-center justify-center px-6 text-center will-change-transform"
        >
          <motion.h2
            style={{ letterSpacing: tracking }}
            className="font-display-wide text-[clamp(3rem,12vw,10rem)] leading-none text-[#0F172A] uppercase"
          >
            Get In Touch
          </motion.h2>
          <motion.div
            style={{ scaleX: lineScale }}
            className="mt-6 h-[3px] w-44 origin-center rounded-full bg-gradient-to-r from-[#EA580C] via-[#F59E0B] to-amber-300"
          />
        </motion.div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/*  4. → EXPERIENCE : tulisan membesar dengan background putih/cream          */
/* -------------------------------------------------------------------------- */
export const ExperienceZoomStage: React.FC = () => {
  const reduce = useReducedMotion();
  const { ref, progress } = useStageProgress();

  // Zoom eksponensial, 1x → 70x (sedikit lebih kecil dari Certificates)
  const scale = useTransform(progress, (v) => {
    const t = clamp01((v - 0.18) / 0.68);
    const eased = t * t * (3 - 2 * t);
    return Math.pow(70, eased);
  });
  const textOpacity = useTransform(progress, [0, 0.14], [0, 1]);
  const tracking = useTransform(progress, [0, 0.05], ['0.02em', '0.02em']);
  const subOpacity = useTransform(progress, [0.08, 0.2, 0.4, 0.55], [0, 1, 1, 0]);
  const flood = useTransform(progress, [0.62, 0.9], [0, 1]);

  if (reduce) return null;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="relative h-[140vh] overflow-clip bg-white"
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-white">
        {/* Grid pattern dengan amber - lebih subtle */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(245,158,11,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,158,11,0.4) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        {/* Radial glow amber */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(245,158,11,0.12), transparent 70%)',
          }}
        />

        {/* SVG supaya huruf tetap tajam walau diperbesar puluhan kali */}
        <svg
          viewBox="0 0 1600 600"
          preserveAspectRatio="xMidYMid meet"
          className="absolute inset-0 h-full w-full"
        >
          <motion.g style={{ scale, originX: 0.5, originY: 0.58 }}>
            <motion.text
              x="800"
              y="360"
              textAnchor="middle"
              fill="#0F172A"
              fontFamily="Oswald, sans-serif"
              fontWeight={700}
              fontSize={180}
              style={{ opacity: textOpacity, letterSpacing: tracking }}
            >
              EXPERIENCE
            </motion.text>
          </motion.g>
        </svg>

        <motion.p
          style={{ opacity: subOpacity }}
          className="font-mono-tech absolute inset-x-0 bottom-[22%] text-center text-xs tracking-[0.32em] text-amber-600 uppercase"
        >
          Professional Journey
        </motion.p>

        {/* Banjir putih → menyatu dengan halaman experience di bawahnya */}
        <motion.div style={{ opacity: flood }} className="absolute inset-0 bg-[#fafafa]" />
      </div>
    </div>
  );
};
