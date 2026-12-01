import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type Variants,
} from 'motion/react';
import { EASE } from './motion/primitives';
import { PORTFOLIO_PROJECTS, ProjectCategory } from '../data/portfolioData';

interface CategoryFoldersProps {
  onCategorySelect: (category: Exclude<ProjectCategory, 'All'>) => void;
}

const MAX_ITEMS_PER_CATEGORY = 5; // Jumlah sertifikat yang dihitung per kategori
const MAX_PREVIEW_CARDS = 4; // Kartu yang menumpuk di dalam folder

/*
 * Bentuk folder memakai sistem koordinat yang sama dengan folder referensi:
 *  - panel belakang : viewBox 340 x 272, tab besar di KANAN atas
 *  - panel depan    : 340 x 198 (digeser ke y = 74), tab di KIRI atas
 * Kedua panel rata di bagian bawah. Radius sudut 22 (sekitar 6,5% lebar folder).
 */
const VB_W = 340;
const VB_H = 272;
const FRONT_Y = 74;

const BACK_PATH =
  'M0 56A22 22 0 0 1 22 34L146 34C170 34 172 0 198 0L318 0A22 22 0 0 1 340 22L340 250A22 22 0 0 1 318 272L22 272A22 22 0 0 1 0 250Z';
const FRONT_PATH =
  'M0 22A22 22 0 0 1 22 0L118 0C144 0 146 32 172 32L318 32A22 22 0 0 1 340 54L340 176A22 22 0 0 1 318 198L22 198A22 22 0 0 1 0 176Z';

// Warna panel belakang (seragam navy) dan bayangan netral
const BACK_TONE = ['#3A465C', '#141C2E'];
const SHADOW = 'rgba(15, 23, 42, 0.30)';

// Panel depan sedikit tembus pandang supaya sertifikat di dalam samar terlihat (seperti kaca di referensi).
// Naikkan ke 1 kalau ingin warna solid lagi.
const FRONT_OPACITY = 0.9;

// Seberapa jauh folder ikut miring mengikuti kursor (derajat)
const TILT_Y = 4;
const TILT_X = 3;

/* -------------------------------------------------------------------------- */
/*  Variants Motion                                                            */
/* -------------------------------------------------------------------------- */
const FOLDER_ENTRANCE: Variants = {
  hidden: { opacity: 0, y: 70, scale: 0.94 },
  show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.95, ease: EASE } },
};

// Panel depan condong ke arah penonton: sisi atasnya melebar sekitar 4% dan naik sedikit.
const FOLDER_FRONT: Variants = {
  rest: { rotateX: 0, transition: { type: 'spring', stiffness: 260, damping: 26 } },
  open: { rotateX: -7.5, transition: { type: 'spring', stiffness: 240, damping: 22 } },
  pinned: { rotateX: -7.5, transition: { type: 'spring', stiffness: 240, damping: 22 } },
};

const FOLDER_GLOW: Variants = {
  rest: { opacity: 0.5 },
  open: { opacity: 0.8 },
  pinned: { opacity: 0.8 },
};

interface CertCustom {
  idx: number;
  total: number;
}

// Kartu paling belakang paling tinggi, tiap kartu di depannya sedikit lebih rendah dan lebih miring.
// Semua nilai y dalam persen tinggi kartu itu sendiri.
const CARD_X = [-1.2, 0.4, 2.6, 4.4]; // % lebar kartu
const CARD_ROT = [-1.4, 0.6, 1.5, 2.2]; // derajat

// Saat folder dikunci terbuka lewat menu "Open folder", sertifikat naik jauh lebih tinggi dan melebar
// (nilai diukur dari rekaman referensi: y dalam % tinggi kartu, x dalam % lebar kartu).
const PIN_X = [-18, -8, 6.5, 18];
const PIN_Y = [-91, -73, -59, -47];
const PIN_ROT = [-4, -1.5, 1.2, 3.5];

const FOLDER_CERT: Variants = {
  rest: ({ idx, total }: CertCustom) => ({
    x: `${CARD_X[idx] * 0.4}%`,
    y: `${idx * 1.8}%`,
    rotate: CARD_ROT[idx] * 0.4,
    scale: 1,
    boxShadow: '0 4px 10px -4px rgba(0, 0, 0, 0.30)',
    transition: { type: 'spring', stiffness: 240, damping: 26, delay: (total - 1 - idx) * 0.03 },
  }),
  open: ({ idx }: CertCustom) => ({
    x: `${CARD_X[idx]}%`,
    y: `${-22 + idx * 3.5}%`,
    rotate: CARD_ROT[idx],
    scale: 1,
    boxShadow: '0 12px 26px -10px rgba(0, 0, 0, 0.5)',
    transition: { type: 'spring', stiffness: 230, damping: 21, mass: 0.85, delay: idx * 0.035 },
  }),
  pinned: ({ idx }: CertCustom) => ({
    x: `${PIN_X[idx]}%`,
    y: `${PIN_Y[idx]}%`,
    rotate: PIN_ROT[idx],
    scale: 0.9,
    boxShadow: '0 16px 32px -12px rgba(0, 0, 0, 0.55)',
    transition: { type: 'spring', stiffness: 200, damping: 20, mass: 0.9, delay: idx * 0.045 },
  }),
};

/* -------------------------------------------------------------------------- */
/*  Gambar sertifikat dengan fallback kalau file tidak ditemukan               */
/* -------------------------------------------------------------------------- */
const CertThumb: React.FC<{ src?: string }> = ({ src }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[var(--color-bg-primary)]">
        <svg className="h-9 w-9 text-[var(--color-text-muted)]" fill="currentColor" viewBox="0 0 24 24">
          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zM14 2v6h6" />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt=""
      className="h-full w-full object-cover"
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
};

/* -------------------------------------------------------------------------- */
/*  Satu folder                                                                */
/* -------------------------------------------------------------------------- */
interface FolderCardProps {
  id: string;
  name: string;
  front: string[];
  count: number;
  previews: { id: string; image?: string }[];
  onSelect: () => void;
}

const FolderCard: React.FC<FolderCardProps> = ({ id, name, front, count, previews, onSelect }) => {
  const gid = `folder-${id}`;
  const menuId = `${gid}-menu`;
  const reduceMotion = useReducedMotion();

  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);

  const visualState: 'rest' | 'open' | 'pinned' = pinned ? 'pinned' : hovered || focused ? 'open' : 'rest';

  // Posisi kursor di dalam folder, -1 sampai 1. Dihaluskan dengan pegas.
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const spx = useSpring(px, { stiffness: 170, damping: 20, mass: 0.6 });
  const spy = useSpring(py, { stiffness: 170, damping: 20, mass: 0.6 });
  const tiltY = useTransform(spx, [-1, 1], [-TILT_Y, TILT_Y]);
  const tiltX = useTransform(spy, [-1, 1], [TILT_X, -TILT_X]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set(((e.clientX - r.left) / r.width) * 2 - 1);
    py.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };
  const resetTilt = () => {
    px.set(0);
    py.set(0);
  };

  // Tutup menu kalau klik di luar folder atau menekan Escape
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        moreRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  return (
    <motion.div
      // Folder yang menunya terbuka harus berada di atas folder tetangganya
      style={{ transformPerspective: 1000, transformOrigin: '50% 100%', position: 'relative', zIndex: menuOpen ? 40 : 1 }}
      variants={FOLDER_ENTRANCE}
    >
      <motion.div
        ref={rootRef}
        className="relative mx-auto w-full max-w-[360px]"
        style={{ aspectRatio: `${VB_W} / ${VB_H}`, containerType: 'inline-size' }}
        initial="rest"
        animate={visualState}
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
        onPointerLeave={() => {
          setHovered(false);
          resetTilt();
        }}
        onPointerMove={handlePointerMove}
        onFocus={(e) => {
          if (e.target.matches(':focus-visible')) setFocused(true);
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
        }}
      >
        {/* Semua lapisan ikut miring mengikuti kursor */}
        <motion.div
          className="absolute inset-0"
          style={{
            transformPerspective: 900,
            rotateX: reduceMotion ? 0 : tiltX,
            rotateY: reduceMotion ? 0 : tiltY,
          }}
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

          {/* LAYER 2 - SERTIFIKAT (di antara panel belakang dan depan).
              Lebar sekitar 80% folder, menumpuk seperti di referensi. */}
          <div className="pointer-events-none absolute inset-0 z-[2]">
            {previews.map((preview, idx) => (
              <div
                key={`${preview.id}-${idx}`}
                className="absolute"
                style={{ width: '75%', left: '12.5%', top: '42%', zIndex: 2 + idx }}
              >
                <motion.div
                  className="overflow-hidden bg-white will-change-transform"
                  custom={{ idx, total: previews.length }}
                  variants={FOLDER_CERT}
                  style={{
                    aspectRatio: '165 / 115',
                    borderRadius: '2.4cqw',
                    border: '0.7cqw solid rgba(255,255,255,0.92)',
                  }}
                >
                  <CertThumb src={preview.image} />
                </motion.div>
              </div>
            ))}
          </div>

          {/* LAYER 3 - PANEL DEPAN (tab di kiri, condong ke penonton saat hover) */}
          <div className="pointer-events-none absolute inset-0 z-[3]" style={{ perspective: '700px' }}>
            <motion.div
              className="relative h-full w-full will-change-transform"
              style={{ transformOrigin: 'bottom center' }}
              variants={FOLDER_FRONT}
            >
              <svg
                viewBox={`0 0 ${VB_W} ${VB_H}`}
                className="absolute inset-0 h-full w-full overflow-visible"
                style={{ filter: `drop-shadow(0 12px 22px ${SHADOW})` }}
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id={`${gid}-front`} x1="0" y1="0" x2="0.3" y2="1">
                    <stop offset="0%" stopColor={front[0]} stopOpacity={FRONT_OPACITY} />
                    <stop offset="100%" stopColor={front[1]} stopOpacity={FRONT_OPACITY} />
                  </linearGradient>
                  <linearGradient id={`${gid}-glass`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#fff" stopOpacity="0.12" />
                    <stop offset="45%" stopColor="#fff" stopOpacity="0" />
                    <stop offset="100%" stopColor="#000" stopOpacity="0.12" />
                  </linearGradient>
                </defs>
                <g transform={`translate(0 ${FRONT_Y})`}>
                  <path d={FRONT_PATH} fill={`url(#${gid}-front)`} />
                  <path d={FRONT_PATH} fill={`url(#${gid}-glass)`} />
                  <path
                    d={FRONT_PATH}
                    fill="none"
                    stroke="rgba(255,255,255,0.35)"
                    strokeWidth="1.5"
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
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
                  {name}
                </div>
              </div>
            </motion.div>
          </div>

          {/* LAYER 4 - area klik seluruh folder: memilih kategori */}
          <button
            type="button"
            onClick={onSelect}
            aria-label={`${name}, ${count} certificates`}
            className="absolute inset-0 z-[4] cursor-pointer rounded-[6cqw] focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-amber-500"
          />

          {/* LAYER 5 - tombol "ooo" (kanan bawah): membuka menu */}
          <button
            ref={moreRef}
            type="button"
            aria-label={`More options for ${name}`}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={() => setMenuOpen((v) => !v)}
            className="absolute z-[5] flex cursor-pointer items-center justify-center border border-white/25 bg-white/15 transition-colors hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            style={{
              right: '6.7%',
              bottom: '8.3%',
              width: '16.7%',
              aspectRatio: '1 / 1',
              borderRadius: '4.5cqw',
            }}
          >
            <span className="flex items-center" style={{ gap: '0.5cqw' }} aria-hidden="true">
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
            </span>
          </button>
        </motion.div>

        {/* MENU "ooo": muncul di atas tombol, rata kanan */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              id={menuId}
              role="menu"
              aria-label={`${name} options`}
              initial={{ opacity: 0, scale: 0.92, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 4 }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              className="absolute z-[6] border border-white/10 text-white shadow-2xl backdrop-blur-md"
              style={{
                right: '6.7%',
                bottom: 'calc(8.3% + 16.7cqw + 2cqw)',
                width: '46cqw',
                padding: '1.6cqw',
                borderRadius: '3.6cqw',
                background: 'rgba(16, 20, 30, 0.86)',
                transformOrigin: 'bottom right',
              }}
            >
              <button
                type="button"
                role="menuitem"
                autoFocus
                onClick={() => {
                  setPinned((v) => !v);
                  setMenuOpen(false);
                  moreRef.current?.focus();
                }}
                className="block w-full text-left font-medium transition-colors hover:bg-white/10 focus-visible:bg-white/10 focus-visible:outline-none"
                style={{ padding: '2.4cqw 3cqw', borderRadius: '2.4cqw', fontSize: '3.9cqw' }}
              >
                {pinned ? 'Close folder' : 'Open folder'}
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onSelect();
                }}
                className="block w-full text-left font-medium transition-colors hover:bg-white/10 focus-visible:bg-white/10 focus-visible:outline-none"
                style={{ padding: '2.4cqw 3cqw', borderRadius: '2.4cqw', fontSize: '3.9cqw' }}
              >
                Explore All Certificates
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bayangan di bawah folder */}
        <motion.div
          className="pointer-events-none absolute -z-10 blur-3xl"
          variants={FOLDER_GLOW}
          style={{
            top: '25%',
            left: '5%',
            right: '5%',
            bottom: '0%',
            background: `radial-gradient(ellipse at center, ${SHADOW} 0%, transparent 70%)`,
          }}
        />
      </motion.div>
    </motion.div>
  );
};

/* -------------------------------------------------------------------------- */
/*  Daftar folder                                                              */
/* -------------------------------------------------------------------------- */
export const CategoryFolders: React.FC<CategoryFoldersProps> = ({ onCategorySelect }) => {
  // Palet elegan & tenang: emas (amber), terakota, navy, mocha, dan sage.
  // front = gradasi panel depan (terang di atas -> gelap di bawah supaya teks putih tetap terbaca)
  const categories = [
    { id: 'media-production', name: 'Media Production', front: ['#E4B357', '#96651A'] },
    { id: 'visual-arts', name: 'Visual Arts', front: ['#D98E6C', '#8E4A2E'] },
    { id: 'digital-marketing', name: 'Digital Marketing', front: ['#55688C', '#1D2B49'] },
    { id: 'communication', name: 'Communication', front: ['#B59B80', '#6B5139'] },
    { id: 'safety-health', name: 'Safety & Health', front: ['#7FA896', '#2F5D50'] },
  ];

  const getCertificateCount = (categoryName: string) => {
    const allInCategory = PORTFOLIO_PROJECTS.filter((p) => p.category === categoryName);
    return Math.min(allInCategory.length, MAX_ITEMS_PER_CATEGORY);
  };

  // Hanya sertifikat berupa gambar (bukan PDF) yang dipakai untuk pratinjau
  const getCategoryPreview = (categoryName: string) =>
    PORTFOLIO_PROJECTS.filter((p) => p.category === categoryName && p.image && !p.isPdf).slice(
      0,
      MAX_PREVIEW_CARDS,
    );

  return (
    <motion.div
      className="mt-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-14"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.12 }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.13, delayChildren: 0.1 } } }}
    >
      {categories.map((category) => (
        <FolderCard
          key={category.id}
          id={category.id}
          name={category.name}
          front={category.front}
          count={getCertificateCount(category.name)}
          previews={getCategoryPreview(category.name).map((p) => ({ id: p.id, image: p.image }))}
          onSelect={() => onCategorySelect(category.name as Exclude<ProjectCategory, 'All'>)}
        />
      ))}
    </motion.div>
  );
};