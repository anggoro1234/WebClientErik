import React from 'react';
import { motion, type Variants } from 'motion/react';
import { EASE } from './motion/primitives';
import { PORTFOLIO_PROJECTS, ProjectCategory } from '../data/portfolioData';

interface CategoryFoldersProps {
  onCategorySelect: (category: Exclude<ProjectCategory, 'All'>) => void;
}

const MAX_ITEMS_PER_CATEGORY = 5; // Max certificates shown per category

/*
 * Bentuk folder digambar dengan SVG (viewBox 1045 x 840) supaya proporsi
 * dan lengkungannya sama persis dengan desain referensi:
 *  - panel BELAKANG : tab besar di KANAN atas, bahu melengkung, sisi kiri lebih rendah
 *  - panel DEPAN    : tab di KIRI atas, lalu turun melengkung ke kanan
 * Semua ukuran isi memakai persen / cqw, jadi ikut mengecil di layar kecil.
 */
// Warna panel belakang (seragam navy) dan bayangan netral
const BACK_TONE = ['#3A465C', '#141C2E'];
const SHADOW = 'rgba(15, 23, 42, 0.30)';

const VB_W = 1045;
const VB_H = 840;

const BACK_PATH =
  'M0,141 A36,36 0 0 1 36,105 L470,105 C520,105 535,0 610,0 L995,0 A50,50 0 0 1 1045,50 L1045,780 A40,40 0 0 1 1005,820 L40,820 A40,40 0 0 1 0,780 Z';

const FRONT_PATH =
  'M0,268 A40,40 0 0 1 40,228 L385,228 C440,228 455,330 515,330 L1013,330 A32,32 0 0 1 1045,362 L1045,800 A40,40 0 0 1 1005,840 L40,840 A40,40 0 0 1 0,800 Z';


/* -------------------------------------------------------------------------- */
/*  Variants Motion — satu label "rest" / "open" dipakai semua lapisan folder  */
/*  supaya hover, fokus keyboard, dan tap bergerak serempak dan memakai pegas. */
/* -------------------------------------------------------------------------- */
const FOLDER_ENTRANCE: Variants = {
  hidden: { opacity: 0, y: 70, scale: 0.94 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.95, ease: EASE } },
};

const FOLDER_BUTTON: Variants = {
  rest: { y: 0, scale: 1, transition: { type: 'spring', stiffness: 300, damping: 26 } },
  open: { y: -6, scale: 1.02, transition: { type: 'spring', stiffness: 300, damping: 22 } },
  press: { y: -2, scale: 0.985, transition: { type: 'spring', stiffness: 500, damping: 28 } },
};

const FOLDER_FRONT: Variants = {
  rest: { rotateX: 0, transition: { type: 'spring', stiffness: 220, damping: 26 } },
  open: { rotateX: 24, transition: { type: 'spring', stiffness: 190, damping: 20 } },
};

const FOLDER_GLOW: Variants = {
  rest: { opacity: 0.5 },
  open: { opacity: 0.8 },
};

interface CertCustom {
  offset: number;
  spread: number;
  idx: number;
  total: number;
}

const FOLDER_CERT: Variants = {
  rest: ({ offset, idx, total }: CertCustom) => ({
    x: '0%',
    y: '0%',
    rotate: offset * 2,
    scale: 0.97,
    boxShadow: '0 6px 14px -4px rgba(0, 0, 0, 0.35)',
    transition: { type: 'spring', stiffness: 240, damping: 26, delay: (total - 1 - idx) * 0.035 },
  }),
  open: ({ offset, spread, idx }: CertCustom) => ({
    x: `${offset * spread}%`,
    y: `${-(82 - Math.abs(offset) * 9)}%`,
    rotate: offset * 9,
    scale: 1,
    boxShadow: '0 18px 36px -8px rgba(0, 0, 0, 0.55)',
    transition: { type: 'spring', stiffness: 170, damping: 15, mass: 0.9, delay: idx * 0.06 },
  }),
};

export const CategoryFolders: React.FC<CategoryFoldersProps> = ({ onCategorySelect }) => {
  // Palet elegan & tenang: emas (amber), terakota, navy, mocha, dan sage.
  // Semua warna diredam supaya satu keluarga. Panel belakang seragam navy agar rapi.
  // front = gradasi panel depan (terang di atas -> gelap di bawah supaya teks putih tetap terbaca)
  const categories = [
    { id: 'media-production', name: 'Media Production', front: ['#E4B357', '#96651A'] },
    { id: 'visual-arts', name: 'Visual Arts', front: ['#D98E6C', '#8E4A2E'] },
    { id: 'digital-marketing', name: 'Digital Marketing', front: ['#55688C', '#1D2B49'] },
    { id: 'communication', name: 'Communication', front: ['#B59B80', '#6B5139'] },
    { id: 'safety-health', name: 'Safety & Health', front: ['#7FA896', '#2F5D50'] },
  ];

  const getCertificateCount = (categoryName: string) => {
    // Count all certificates in the category, but max 5 will be shown
    const allInCategory = PORTFOLIO_PROJECTS.filter(p => p.category === categoryName);
    return Math.min(allInCategory.length, MAX_ITEMS_PER_CATEGORY);
  };

  const getCategoryPreview = (categoryName: string) => {
    // ONLY show image certificates (NOT PDFs) for preview
    return PORTFOLIO_PROJECTS
      .filter(p => p.category === categoryName && p.image && !p.isPdf)
      .slice(0, 4);
  };

  return (
    <motion.div
      className="mt-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-14"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.12 }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.13, delayChildren: 0.1 } } }}
    >
      {categories.map((category) => {
        const count = getCertificateCount(category.name);
        const previews = getCategoryPreview(category.name);
        const gid = `folder-${category.id}`;

        return (
          <motion.div
            key={category.id}
            style={{ transformPerspective: 1000, transformOrigin: '50% 100%' }}
            variants={FOLDER_ENTRANCE}
          >
          <motion.button
            type="button"
            onClick={() => onCategorySelect(category.name as Exclude<ProjectCategory, 'All'>)}
            aria-label={`${category.name}, ${count} certificates`}
            className="group relative mx-auto block w-full max-w-[360px] text-left focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-amber-500"
            style={{ aspectRatio: `${VB_W} / ${VB_H}`, containerType: 'inline-size' }}
            variants={FOLDER_BUTTON}
            initial="rest"
            animate="rest"
            whileHover="open"
            whileFocus="open"
            whileTap="press"
          >
            {/* LAYER 1 - PANEL BELAKANG (tab besar di kanan) */}
            <svg
              viewBox={`0 0 ${VB_W} ${VB_H}`}
              className="absolute inset-0 z-[1] h-full w-full overflow-visible"
              style={{ filter: `drop-shadow(0 10px 24px ${SHADOW})` }}
              aria-hidden="true"
            >
              <defs>
                <linearGradient id={`${gid}-back`} x1="0" y1="0" x2="0.35" y2="1">
                  <stop offset="0%" stopColor={BACK_TONE[0]} />
                  <stop offset="100%" stopColor={BACK_TONE[1]} />
                </linearGradient>
                <linearGradient id={`${gid}-back-glass`} x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#fff" stopOpacity="0.08" />
                  <stop offset="60%" stopColor="#fff" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={BACK_PATH} fill={`url(#${gid}-back)`} />
              <path d={BACK_PATH} fill={`url(#${gid}-back-glass)`} />
              <path
                d={BACK_PATH}
                fill="none"
                stroke="rgba(255,255,255,0.18)"
                strokeWidth="1.5"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            {/* LAYER 2 - SERTIFIKAT (di antara panel belakang & depan) */}
            <div className="pointer-events-none absolute inset-0 z-[2]">
              {previews.map((preview, idx) => {
                const total = previews.length;
                const offset = idx - (total - 1) / 2; // ... -1, 0, 1 ...
                const spread = total > 3 ? 30 : 38;   // % lebar kartu


                return (
                  <div
                    key={`${preview.id}-${idx}`}
                    className="absolute"
                    style={{ width: '50%', left: '50%', top: '33%', transform: 'translateX(-50%)', zIndex: 2 + idx }}
                  >
                    <motion.div
                      className="overflow-hidden bg-white will-change-transform"
                      custom={{ offset, spread, idx, total }}
                      variants={FOLDER_CERT}
                      style={{
                        aspectRatio: '165 / 115',
                        borderRadius: '3cqw',
                        border: '1.5cqw solid white',
                      }}
                    >
                    {preview.image && !preview.isPdf ? (
                      <img
                        src={preview.image}
                        alt={preview.title}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-[var(--color-bg-primary)]">
                        <svg className="h-9 w-9 text-[var(--color-text-muted)]" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zM14 2v6h6" />
                        </svg>
                      </div>
                    )}
                    </motion.div>
                  </div>
                );
              })}
            </div>

            {/* LAYER 3 - PANEL DEPAN (tab di kiri, miring saat hover) */}
            <div className="absolute inset-0 z-[3]" style={{ perspective: '900px' }}>
              <motion.div
                className="relative h-full w-full will-change-transform"
                style={{ transformOrigin: 'bottom center' }}
                variants={FOLDER_FRONT}
              >
                <svg
                  viewBox={`0 0 ${VB_W} ${VB_H}`}
                  className="absolute inset-0 h-full w-full overflow-visible"
                  style={{ filter: `drop-shadow(0 22px 34px ${SHADOW})` }}
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id={`${gid}-front`} x1="0" y1="0" x2="0.3" y2="1">
                      <stop offset="0%" stopColor={category.front[0]} />
                      <stop offset="100%" stopColor={category.front[1]} />
                    </linearGradient>
                    <linearGradient id={`${gid}-glass`} x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#fff" stopOpacity="0.12" />
                      <stop offset="45%" stopColor="#fff" stopOpacity="0" />
                      <stop offset="100%" stopColor="#000" stopOpacity="0.12" />
                    </linearGradient>
                  </defs>
                  <path d={FRONT_PATH} fill={`url(#${gid}-front)`} />
                  <path d={FRONT_PATH} fill={`url(#${gid}-glass)`} />
                  <path
                    d={FRONT_PATH}
                    fill="none"
                    stroke="rgba(255,255,255,0.35)"
                    strokeWidth="1.5"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>

                {/* Bantalan dalam (area lebih gelap di panel depan) */}
                <div
                  className="pointer-events-none absolute border border-white/10 bg-black/[0.07]"
                  style={{
                    left: '10%',
                    right: '9.5%',
                    top: '50%',
                    bottom: '4.5%',
                    borderRadius: '4cqw',
                  }}
                />

                {/* Angka + label (kiri bawah) */}
                <div
                  className="absolute text-left text-white"
                  style={{ left: '8%', bottom: '8.5%', textShadow: '0 1px 3px rgba(0,0,0,0.28)' }}
                >
                  <div className="font-bold leading-none" style={{ fontSize: '10.5cqw' }}>
                    {count}
                  </div>
                  <div className="mt-[1.2cqw] font-bold leading-none" style={{ fontSize: '4cqw' }}>
                    {category.name}
                  </div>
                </div>

                {/* Tombol "ooo" (kanan bawah) */}
                <div
                  className="absolute flex items-center justify-center border border-white/25 bg-white/15"
                  style={{
                    right: '6.7%',
                    bottom: '8.3%',
                    width: '16.7%',
                    aspectRatio: '1 / 1',
                    borderRadius: '4.5cqw',
                  }}
                  aria-hidden="true"
                >
                  <div className="flex items-center" style={{ gap: '0.5cqw' }}>
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="rounded-full border-white"
                        style={{
                          width: '2.6cqw',
                          height: '2.6cqw',
                          borderWidth: '0.55cqw',
                          borderStyle: 'solid',
                        }}
                      />
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Drop shadow */}
            <motion.div
              className="absolute -z-10 blur-3xl"
              variants={FOLDER_GLOW}
              style={{
                top: '25%',
                left: '5%',
                right: '5%',
                bottom: '0%',
                background: `radial-gradient(ellipse at center, ${SHADOW} 0%, transparent 70%)`,
              }}
            />
          </motion.button>
          </motion.div>
        );
      })}
    </motion.div>
  );
};