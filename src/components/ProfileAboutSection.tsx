import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Building2,
  Eye,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { experiencesData } from '../data/experiencesData';

type PillarId =
  | 'haryanto-motor'
  | 'mutu-mutiara'
  | 'rosalia-indah'
  | 'rosalia-express'
  | 'amanah-mulia';
type ReadingMode = 'spotlight' | 'fullbio';
type PillarIcon = 'safety' | 'audit' | 'transport' | 'partnership' | 'marketing';

interface PillarConfig {
  id: PillarId;
  label: string;
  shortTag: string;
  subjectCue: string;
  /** Spotlight coordinate within the center portrait frame (%) */
  focalX: number;
  focalY: number;
  /** Gentle directional shift on center photo when pillar is active (px) */
  shiftX: number;
  shiftY: number;
  icon: PillarIcon;
}

interface BioSegment {
  text: string;
  pillar?: PillarId;
}

type PillarPresentation = Pick<PillarConfig, 'id' | 'focalX' | 'focalY' | 'shiftX' | 'shiftY' | 'icon' | 'subjectCue'>;

const PILLAR_PRESENTATIONS: PillarPresentation[] = [
  {
    id: 'haryanto-motor',
    subjectCue: 'Keamanan & Operasional',
    focalX: 16,
    focalY: 45,
    shiftX: 8,
    shiftY: -2,
    icon: 'safety',
  },
  {
    id: 'mutu-mutiara',
    subjectCue: 'Audit & Keselamatan Kerja',
    focalX: 33,
    focalY: 43,
    shiftX: 4,
    shiftY: -2,
    icon: 'audit',
  },
  {
    id: 'amanah-mulia',
    subjectCue: 'Pemasaran & Stakeholder',
    focalX: 50,
    focalY: 36,
    shiftX: 0,
    shiftY: -3,
    icon: 'marketing',
  },
  {
    id: 'rosalia-indah',
    subjectCue: 'Operasional & Armada',
    focalX: 67,
    focalY: 43,
    shiftX: -4,
    shiftY: -2,
    icon: 'transport',
  },
  {
    id: 'rosalia-express',
    subjectCue: 'Pengembangan Kemitraan',
    focalX: 84,
    focalY: 43,
    shiftX: -8,
    shiftY: -2,
    icon: 'partnership',
  },
];

const PILLARS: PillarConfig[] = PILLAR_PRESENTATIONS.map((presentation) => {
  const experience = experiencesData.find(({ id }) => id === presentation.id);
  if (!experience) {
    throw new Error(`Missing experience data for profile focus "${presentation.id}".`);
  }
  return {
    ...presentation,
    label: experience.company,
    shortTag: experience.role,
  };
});

const BIO_PARAGRAPHS: BioSegment[][] = [
  [
    { text: 'Lulusan S1 Ilmu Komunikasi Universitas Pasundan dengan pengalaman profesional di ' },
    { text: 'PT. Haryanto Motor Indonesia', pillar: 'haryanto-motor' },
    { text: ', ' },
    { text: 'PT. Mutu Mutiara Sertifikasi', pillar: 'mutu-mutiara' },
    { text: ', ' },
    { text: 'PT. Rosalia Indah Transport', pillar: 'rosalia-indah' },
    { text: ', ' },
    { text: 'PT. Rosalia Express', pillar: 'rosalia-express' },
    { text: ', serta ' },
    { text: 'PT. Amanah Mulia Niaga', pillar: 'amanah-mulia' },
    { text: '.' },
  ],
  [
    { text: 'Bidang yang ditekuni meliputi ' },
    { text: 'keamanan dan dukungan operasional', pillar: 'haryanto-motor' },
    { text: ', ' },
    { text: 'inspeksi K3 dan audit keselamatan kerja', pillar: 'mutu-mutiara' },
    { text: ', ' },
    { text: 'operasional serta koordinasi armada', pillar: 'rosalia-indah' },
    { text: ', ' },
    {
      text: 'pengembangan bisnis dan kemitraan',
      pillar: 'rosalia-express',
    },
    { text: ', ' },
    { text: 'pemasaran dan koordinasi stakeholder', pillar: 'amanah-mulia' },
    { text: '. Kompetensi K3 diperkuat dengan sertifikasi Ahli K3 Umum Kemnaker RI 2026.' },
  ],
  [
    { text: 'Perpaduan pengalaman di bidang ' },
    { text: 'operasional dan keamanan', pillar: 'haryanto-motor' },
    { text: ', ' },
    { text: 'keselamatan kerja', pillar: 'mutu-mutiara' },
    { text: ', ' },
    { text: 'transportasi', pillar: 'rosalia-indah' },
    { text: ', ' },
    { text: 'pengembangan kemitraan', pillar: 'rosalia-express' },
    { text: ', serta ' },
    { text: 'pemasaran', pillar: 'amanah-mulia' },
    { text: ' menjadi bekal untuk terus mendukung proses bisnis yang efektif dan lingkungan kerja yang aman.' },
  ],
];

function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function renderPillarIcon(kind: PillarIcon) {
  switch (kind) {
    case 'safety':
      return <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case 'audit':
      return <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case 'transport':
      return <Truck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case 'partnership':
      return <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
    case 'marketing':
      return <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  }
}

export const ProfileAboutSection: React.FC = () => {
  const [selectedPillar, setSelectedPillar] = useState<PillarId | null>(null);
  const [hoveredPillar, setHoveredPillar] = useState<PillarId | null>(null);
  const [readingMode, setReadingMode] = useState<ReadingMode>('spotlight');
  const [isVisible, setIsVisible] = useState<boolean>(getPrefersReducedMotion);
  const [imageFailed, setImageFailed] = useState<boolean>(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const leftColRef = useRef<HTMLDivElement | null>(null);
  const photoCardRef = useRef<HTMLDivElement | null>(null);
  const photoImgWrapRef = useRef<HTMLDivElement | null>(null);
  const rightColRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);

  const reducedMotionRef = useRef<boolean>(getPrefersReducedMotion());
  const activePillarRef = useRef<PillarId | null>(null);
  const animRef = useRef<number | null>(null);

  const pointerTargetRef = useRef({
    nx: 0,
    ny: 0,
    active: false,
    pxPct: 50,
    pyPct: 50,
  });

  const activePillar: PillarId | null = hoveredPillar ?? selectedPillar;
  activePillarRef.current = activePillar;

  const activePillarConfig = useMemo(
    () => PILLARS.find((p) => p.id === activePillar) ?? null,
    [activePillar],
  );

  const handleTogglePillar = useCallback((id: PillarId) => {
    setSelectedPillar((prev) => (prev === id ? null : id));
  }, []);

  const handleResetFocus = useCallback(() => {
    setSelectedPillar(null);
    setHoveredPillar(null);
  }, []);

  // Track prefers-reduced-motion safely
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;
    if (mq.matches) {
      setIsVisible(true);
    }

    const onChange = (event: MediaQueryListEvent) => {
      reducedMotionRef.current = event.matches;
      if (event.matches) {
        setIsVisible(true);
      }
    };

    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    if (typeof mq.addListener === 'function') {
      mq.addListener(onChange);
      return () => mq.removeListener(onChange);
    }
    return undefined;
  }, []);

  // Staggered entrance reveal via safe IntersectionObserver
  useEffect(() => {
    if (reducedMotionRef.current) {
      setIsVisible(true);
      return;
    }

    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (let i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -48px 0px' },
    );

    observer.observe(section);

    return () => {
      observer.disconnect();
    };
  }, []);

  // Bounded cursor-driven 3D tilt (max ±3deg) and layered depth parallax across the 3 columns
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let cancelled = false;
    let curNx = 0;
    let curNy = 0;
    let curShiftX = 0;
    let curShiftY = 0;
    let curScale = 1.015;
    let lastTime = performance.now();

    const resetTransforms = () => {
      if (photoCardRef.current) photoCardRef.current.style.transform = 'none';
      if (photoImgWrapRef.current) photoImgWrapRef.current.style.transform = 'none';
      if (leftColRef.current) leftColRef.current.style.transform = 'none';
      if (rightColRef.current) rightColRef.current.style.transform = 'none';
      if (sheenRef.current) sheenRef.current.style.opacity = '0';
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || reducedMotionRef.current) return;
      const s = sectionRef.current;
      if (!s) return;
      const rect = s.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const relX = clamp((e.clientX - rect.left) / rect.width, 0, 1);
      const relY = clamp((e.clientY - rect.top) / rect.height, 0, 1);
      pointerTargetRef.current.nx = (relX - 0.5) * 2;
      pointerTargetRef.current.ny = (relY - 0.5) * 2;
      pointerTargetRef.current.pxPct = relX * 100;
      pointerTargetRef.current.pyPct = relY * 100;
      pointerTargetRef.current.active = true;
    };

    const handlePointerLeave = () => {
      pointerTargetRef.current.nx = 0;
      pointerTargetRef.current.ny = 0;
      pointerTargetRef.current.active = false;
    };

    section.addEventListener('pointermove', handlePointerMove, { passive: true });
    section.addEventListener('pointerleave', handlePointerLeave);

    const tick = (now: number) => {
      if (cancelled) return;
      const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.05);
      lastTime = now;

      if (reducedMotionRef.current) {
        resetTransforms();
        animRef.current = requestAnimationFrame(tick);
        return;
      }

      const target = pointerTargetRef.current;
      const pillarId = activePillarRef.current;
      const pillarCfg = pillarId
        ? PILLARS.find((item) => item.id === pillarId) ?? null
        : null;

      const lerp = 1 - Math.exp(-8.5 * dt);
      curNx += (target.nx - curNx) * lerp;
      curNy += (target.ny - curNy) * lerp;

      const desiredShiftX = pillarCfg ? pillarCfg.shiftX : 0;
      const desiredShiftY = pillarCfg ? pillarCfg.shiftY : 0;
      const desiredScale = pillarCfg ? 1.045 : target.active ? 1.025 : 1.01;

      const pillarLerp = 1 - Math.exp(-6.5 * dt);
      curShiftX += (desiredShiftX - curShiftX) * pillarLerp;
      curShiftY += (desiredShiftY - curShiftY) * pillarLerp;
      curScale += (desiredScale - curScale) * pillarLerp;

      // 1. Center portrait showcase card bounded 3D tilt (strictly within ±3deg)
      const cardEl = photoCardRef.current;
      if (cardEl) {
        const rotX = clamp(-curNy * 2.5, -3, 3);
        const rotY = clamp(curNx * 2.8, -3, 3);
        cardEl.style.transform = `perspective(1100px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      }

      // 2. Inner portrait subtle depth parallax + pillar focus shift
      const imgWrapEl = photoImgWrapRef.current;
      if (imgWrapEl) {
        const imgX = -curNx * 6 + curShiftX;
        const imgY = -curNy * 4 + curShiftY;
        imgWrapEl.style.transform = `translate3d(${imgX.toFixed(2)}px, ${imgY.toFixed(2)}px, 0) scale(${curScale.toFixed(4)})`;
      }

      // 3. Subtle layered counter-depth on left & right columns
      const leftEl = leftColRef.current;
      if (leftEl) {
        leftEl.style.transform = `translate3d(${(curNx * 3).toFixed(2)}px, ${(curNy * 2).toFixed(2)}px, 0)`;
      }
      const rightEl = rightColRef.current;
      if (rightEl) {
        rightEl.style.transform = `translate3d(${(curNx * 4).toFixed(2)}px, ${(curNy * 2.5).toFixed(2)}px, 0)`;
      }

      // 4. Cursor-reactive warm sheen inside center frame
      const sheenEl = sheenRef.current;
      if (sheenEl) {
        if (target.active) {
          sheenEl.style.opacity = '1';
          sheenEl.style.background = `radial-gradient(360px circle at ${target.pxPct.toFixed(1)}% ${target.pyPct.toFixed(1)}%, rgba(201, 107, 32, 0.12), rgba(212, 160, 84, 0.04) 42%, transparent 72%)`;
        } else {
          sheenEl.style.opacity = '0';
        }
      }

      animRef.current = requestAnimationFrame(tick);
    };

    animRef.current = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      section.removeEventListener('pointermove', handlePointerMove);
      section.removeEventListener('pointerleave', handlePointerLeave);
      if (animRef.current !== null) {
        cancelAnimationFrame(animRef.current);
        animRef.current = null;
      }
    };
  }, []);

  const isFullBio = readingMode === 'fullbio';
  const spotlightX = activePillarConfig ? activePillarConfig.focalX : 50;
  const spotlightY = activePillarConfig ? activePillarConfig.focalY : 34;

  return (
    <section
      ref={sectionRef}
      aria-labelledby="about-heading"
      className={`profile-about-section relative w-full overflow-hidden border-t transition-colors duration-500 border-[var(--color-border)] bg-[var(--color-bg-primary)] text-[var(--color-navy-primary)]`}
    >
      {/* Subtle architectural drafting grid background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-500"
        style={{
          opacity: 0.08,
          backgroundImage: 'linear-gradient(to right, rgba(217, 204, 186, 0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(217, 204, 186, 0.4) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
        {/* Top Utility Strip: Eyebrow + Reading Focus Mode Toggle */}
        <div
          className={`mb-10 flex flex-wrap items-center justify-between gap-4 border-b pb-4 transition-colors duration-300 border-[var(--color-border)]`}
        >
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 rounded-full bg-[var(--color-orange-primary)] shadow-[0_0_10px_var(--color-orange-glow)]"
            />
            <span className="font-mono-tech text-xs font-medium tracking-[0.22em] text-[var(--color-orange-primary)] uppercase">
              Profile &amp; About
            </span>
          </div>

          {/* Interactive Reading / Focus Mode Toggle */}
          <div
            role="group"
            aria-label="Reading contrast mode"
            className={`inline-flex items-center rounded-full border p-0.5 transition-colors duration-300 ${
              isFullBio
                ? 'border-[var(--color-navy-primary)]/15 bg-[var(--color-navy-primary)]/5'
                : 'border-[var(--color-border)] bg-[var(--color-bg-card)] shadow-xs'
            }`}
          >
            <button
              type="button"
              onClick={() => setReadingMode('spotlight')}
              aria-pressed={!isFullBio}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-orange-primary)] ${
                !isFullBio
                  ? 'bg-[var(--color-orange-primary)] text-white shadow-[var(--shadow-warm)]'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-navy-primary)]'
              }`}
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Spotlight View</span>
            </button>
            <button
              type="button"
              onClick={() => setReadingMode('fullbio')}
              aria-pressed={isFullBio}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-orange-primary)] ${
                isFullBio
                  ? 'bg-[var(--color-orange-primary)] text-white shadow-[var(--shadow-warm)]'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-navy-primary)]'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Full Bio</span>
            </button>
          </div>
        </div>

        {/* 3-COLUMN LAYOUT: Left (Name & Pillars) | Center (Portrait Photo) | Right (Full Description) */}
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)_minmax(0,1.22fr)] lg:gap-8 xl:gap-10">
          {/* COLUMN 1 (LEFT): Identity, Name & Interactive Domain Selector */}
          <div
            ref={leftColRef}
            className="flex flex-col justify-center will-change-transform"
          >
            <h2
              id="about-heading"
              className={`profile-name-reveal font-display-wide text-[clamp(1.9rem,3vw,2.85rem)] leading-[1.06] font-bold uppercase text-[var(--color-navy-primary)] ${isVisible ? 'is-revealed' : ''}`}
            >
              TUBAGUS FARRY NUR RAMADHANA
            </h2>

            {/* Safety-accent animated underline */}
            <div
              className={`mt-4 h-[3px] w-full max-w-[200px] overflow-hidden rounded-full bg-[var(--color-border)]`}
            >
              <div
                className={`profile-underline-reveal h-full w-full origin-left bg-gradient-to-r from-[var(--color-orange-primary)] via-[var(--color-gold)] to-[var(--color-gold)] ${
                  isVisible ? 'is-revealed' : ''
                }`}
              />
            </div>

            {/* Role Badge Summary */}
            <p
              className={`profile-stagger-item mt-4 inline-flex flex-wrap items-center gap-x-1.5 gap-y-1 rounded-xl border px-3.5 py-2.5 text-xs font-medium leading-relaxed transition-colors duration-300 border-[var(--color-gold)]/30 bg-[var(--color-gold)]/12 text-[var(--color-gold)] ${isVisible ? 'is-revealed' : ''}`}
              style={{ '--stagger-delay': '120ms' } as React.CSSProperties}
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[var(--color-orange-primary)]" aria-hidden="true" />
              <span>
                Ilmu Komunikasi &bull; Operasional &amp; Logistik &bull; Ahli K3 Umum Kemnaker RI 2026
              </span>
            </p>

            {/* Interactive Domain Pillars */}
            <div
              className={`profile-stagger-item mt-6 ${isVisible ? 'is-revealed' : ''}`}
              style={{ '--stagger-delay': '210ms' } as React.CSSProperties}
            >
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="font-mono-tech text-[10px] font-medium tracking-[0.18em] uppercase text-[var(--color-text-muted)]">
                  Sorot Bidang &amp; Kompetensi
                </span>
                {selectedPillar && (
                  <button
                    type="button"
                    onClick={handleResetFocus}
                    className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-orange-primary)] border-[var(--color-border)] bg-[var(--color-bg-card)] text-[var(--color-gold)] hover:border-[var(--color-orange-primary)]/60 hover:bg-[var(--color-orange-primary)]/20 hover:text-[var(--color-navy-primary)]"
                  >
                    <RotateCcw className="h-3 w-3" aria-hidden="true" />
                    <span>Reset Focus</span>
                  </button>
                )}
              </div>

              <div
                role="group"
                aria-label="Highlight experience domains"
                className="flex flex-col gap-2"
              >
                {PILLARS.map((pillar) => {
                  const isLocked = selectedPillar === pillar.id;
                  const isActive = activePillar === pillar.id;
                  return (
                    <button
                      key={pillar.id}
                      type="button"
                      onClick={() => handleTogglePillar(pillar.id)}
                      onMouseEnter={() => setHoveredPillar(pillar.id)}
                      onMouseLeave={() => setHoveredPillar(null)}
                      onFocus={() => setHoveredPillar(pillar.id)}
                      onBlur={() => setHoveredPillar(null)}
                      aria-pressed={isLocked}
                      className={`group flex w-full items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-orange-primary)] ${
                        isActive
                          ? 'border-[var(--color-orange-primary)] bg-[var(--color-orange-primary)]/12 text-[var(--color-navy-primary)] shadow-[0_0_22px_-6px_var(--color-orange-glow)]'
                          : 'border-[var(--color-border)] bg-[var(--color-bg-card)] text-[var(--color-text-primary)] hover:border-[var(--color-gold)]/45 hover:bg-[var(--color-bg-secondary)] hover:text-[var(--color-navy-primary)]'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                            isActive
                              ? 'border-[var(--color-orange-primary)] bg-[var(--color-orange-primary)] text-white'
                              : 'border-[var(--color-border)] bg-[var(--color-navy-primary)]/75 text-[var(--color-gold)]'
                          }`}
                        >
                          {renderPillarIcon(pillar.icon)}
                        </span>
                        <span className="flex flex-col">
                          <span className={`text-xs font-semibold leading-snug ${
                            isActive ? 'text-[var(--color-navy-primary)]' : 'text-[var(--color-text-primary)]'
                          }`}>
                            {pillar.label}
                          </span>
                          <span className={`text-[11px] ${
                            isActive ? 'text-[var(--color-orange-primary)]' : 'text-[var(--color-text-muted)]'
                          }`}>
                            {pillar.shortTag}
                          </span>
                        </span>
                      </span>

                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 shrink-0 rounded-full transition-all duration-200 ${
                          isLocked
                            ? 'scale-110 bg-[var(--color-orange-primary)] shadow-[0_0_10px_var(--color-orange-glow)]'
                            : isActive
                              ? 'bg-[var(--color-orange-primary)]'
                              : 'bg-[var(--color-border)] group-hover:bg-[var(--color-gold)]/60'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* COLUMN 2 (CENTER): Interactive Group Portrait Frame — Faces 100% Clear & Unobstructed */}
          <div
            className={`profile-stagger-item flex items-center justify-center ${
              isVisible ? 'is-revealed' : ''
            }`}
            style={{ '--stagger-delay': '150ms' } as React.CSSProperties}
          >
            <div
              ref={photoCardRef}
              className={`profile-glass-card relative w-full max-w-[460px] overflow-hidden rounded-2xl border transition-[background-color,border-color,box-shadow] duration-500 will-change-transform lg:max-w-none ${
                isFullBio
                  ? 'border-[var(--color-orange-primary)]/35 bg-[var(--color-bg-card)] shadow-[0_24px_64px_-16px_rgba(23,32,51,0.18)]'
                  : 'border-[var(--color-border)] bg-[var(--color-bg-card)] shadow-[0_24px_60px_-20px_rgba(23,32,51,0.12)]'
              }`}
            >
              {/* Architectural corner crosshairs / brackets */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-3 left-3 z-20 h-4 w-4 border-t-2 border-l-2 border-[var(--color-orange-primary)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-3 right-3 z-20 h-4 w-4 border-t-2 border-r-2 border-[var(--color-orange-primary)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 left-3 z-20 h-4 w-4 border-b-2 border-l-2 border-[var(--color-navy-primary)]/70"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-3 bottom-3 z-20 h-4 w-4 border-r-2 border-b-2 border-[var(--color-navy-primary)]/70"
              />

              {/* Reframe the group portrait to reduce the white fade at its lower edge. */}
              <div className="relative aspect-square w-full overflow-hidden bg-white">
                <div
                  ref={photoImgWrapRef}
                  className="profile-bg-parallax h-full w-full will-change-transform"
                >
                  {!imageFailed ? (
                    <img
                      src="/fotoErick/GoldandWhiteLuxuryBackgroundInstagramPost.png"
                      alt="Tubagus Farry Nur Ramadhana bersama rekan kerja dalam berbagai peran profesional"
                      loading="lazy"
                      decoding="async"
                      onError={() => setImageFailed(true)}
                      className="h-full w-full object-cover object-[50%_35%] select-none"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[var(--color-navy-primary)] via-slate-800 to-[var(--color-navy-primary)] p-6 text-center text-white">
                      <span className="font-display-wide text-4xl font-bold tracking-wider text-[var(--color-gold)]">
                        TFNR
                      </span>
                      <span className="mt-2 text-xs tracking-[0.2em] text-white/90 uppercase">
                        Tubagus Farry Nur Ramadhana
                      </span>
                    </div>
                  )}
                </div>

                {/* Directional Subject Spotlight Overlay when hovering/selecting a pillar */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-all duration-500"
                  style={{
                    background: activePillarConfig
                      ? `radial-gradient(ellipse 30% 52% at ${spotlightX}% ${spotlightY}%, rgba(255, 255, 255, 0) 0%, rgba(23, 32, 51, 0.16) 64%, rgba(23, 32, 51, 0.38) 100%)`
                      : 'linear-gradient(180deg, rgba(23, 32, 51, 0) 76%, rgba(23, 32, 51, 0.10) 100%)',
                  }}
                />

                {/* Cursor-reactive subtle warm gloss */}
                <div
                  ref={sheenRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300"
                />

                {/* Minimal bottom cue pill tucked at very bottom edge (never overlaps faces) */}
                <div
                  aria-live="polite"
                  className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex justify-center transition-all duration-300"
                  style={{
                    opacity: activePillarConfig ? 1 : 0,
                    transform: activePillarConfig
                      ? 'translate3d(0, 0, 0)'
                      : 'translate3d(0, 8px, 0)',
                  }}
                >
                  <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-orange-primary)]/30 bg-[var(--color-navy-primary)]/90 px-3.5 py-1 text-[11px] font-medium text-white shadow-md backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-gold)]" aria-hidden="true" />
                    <span className="font-mono-tech tracking-[0.12em] uppercase">
                      {activePillarConfig ? activePillarConfig.subjectCue : ''}
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* COLUMN 3 (RIGHT): Full Verbatim Indonesian Biography with Staggered Cascade & Domain Highlights */}
          <div
            ref={rightColRef}
            className={`relative rounded-2xl border p-6 transition-[background-color,border-color,box-shadow] duration-500 will-change-transform sm:p-7 ${
              isFullBio
                ? 'border-[var(--color-orange-primary)]/35 bg-[var(--color-navy-primary)]/95 shadow-[0_24px_60px_-20px_rgba(23,32,51,0.20)] backdrop-blur-xl'
                : 'border-[var(--color-border)] bg-[var(--color-bg-card)]/85 shadow-[0_20px_50px_-24px_rgba(23,32,51,0.10)] backdrop-blur-md'
            }`}
          >
            {/* Accent bar on top edge of description card */}
            <div
              aria-hidden="true"
              className="mb-5 h-[2px] w-16 rounded-full bg-gradient-to-r from-[var(--color-orange-primary)] to-[var(--color-gold)]"
            />

            <div className="space-y-4">
              {BIO_PARAGRAPHS.map((segments, pIdx) => (
                <p
                  key={pIdx}
                  className={`profile-stagger-item text-sm leading-[1.78] sm:text-[15px] ${
                    isFullBio
                      ? activePillar
                        ? 'text-white/70'
                        : 'text-white/95'
                      : activePillar
                        ? 'text-[var(--color-text-muted)]'
                        : 'text-[var(--color-text-primary)]'
                  } ${isVisible ? 'is-revealed' : ''}`}
                  style={{ '--stagger-delay': `${200 + pIdx * 125}ms` } as React.CSSProperties}
                >
                  {segments.map((segment, sIdx) => {
                    if (!segment.pillar) {
                      return <React.Fragment key={sIdx}>{segment.text}</React.Fragment>;
                    }

                    const isMatch = activePillar === segment.pillar;
                    return (
                      <span
                        key={sIdx}
                        onClick={() => handleTogglePillar(segment.pillar!)}
                        onMouseEnter={() => setHoveredPillar(segment.pillar!)}
                        onMouseLeave={() => setHoveredPillar(null)}
                        className={`profile-bio-phrase -mx-0.5 cursor-pointer rounded-[4px] px-0.5 box-decoration-clone transition-[background-color,color,box-shadow,border-color] duration-250 ${
                          isMatch
                            ? isFullBio
                              ? 'bg-[var(--color-orange-primary)]/25 text-white shadow-[inset_0_-2px_0_var(--color-gold),0_0_16px_var(--color-orange-glow)]'
                              : 'bg-[var(--color-orange-soft)] text-[var(--color-navy-primary)] shadow-[inset_0_-2px_0_var(--color-orange-primary)]'
                            : activePillar
                              ? isFullBio
                                ? 'text-white/65 hover:text-[var(--color-gold)]'
                                : 'text-[var(--color-text-muted)] hover:text-[var(--color-navy-primary)]'
                              : isFullBio
                                ? 'border-b border-dashed border-[var(--color-gold)]/35 text-white hover:border-[var(--color-gold)] hover:bg-[var(--color-orange-primary)]/18'
                                : 'border-b border-dashed border-[var(--color-orange-primary)]/40 text-[var(--color-navy-primary)] hover:border-[var(--color-orange-primary)] hover:bg-[var(--color-orange-primary)]/10'
                        }`}
                      >
                        {segment.text}
                      </span>
                    );
                  })}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
