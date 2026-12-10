import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  lazy,
  Suspense,
} from 'react';
import { ChevronDown } from 'lucide-react';
// Dimuat terpisah supaya three.js dan rapier tidak memperberat bundle awal
const Lanyard3D = lazy(() => import('./Lanyard3D'));

interface HeroEntranceProps {
  onEnterPortfolio: () => void;
  replaySignal?: number;
}

type LineId = 'welcome' | 'tomy' | 'portfolio';
type EntranceMode =
  | 'foundation-drop'
  | 'crane-drop'
  | 'block-stack'
  | 'beam-slide-left'
  | 'beam-slide-right';

interface LineDefinition {
  id: LineId;
  text: string;
  colorClass: string;
  wireframeClass: string;
  sizeClass: string;
  elevationLabel: string;
  isFoundation?: boolean;
}

interface LetterBlueprint {
  index: number;
  lineId: LineId;
  lineIndex: number;
  char: string;
  startSec: number;
  durationSec: number;
  mode: EntranceMode;
  isFoundation: boolean;
}

interface RectBox {
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
  right: number;
  bottom: number;
}

interface LetterPhysics {
  // Entrance state
  landed: boolean;
  // Spring state for bounce / renovation / impact
  y: number;
  vy: number;
  scaleX: number;
  vScaleX: number;
  scaleY: number;
  vScaleY: number;
  rotZ: number;
  vRotZ: number;
  // Smoothed hover magnetic/tilt state
  hx: number;
  hy: number;
  hRotX: number;
  hRotY: number;
  hScale: number;
  // Wireframe & box highlight flashes (0..1)
  wireFlash: number;
  boxFlash: number;
  hoverAlpha: number;
}

type ParticleKind = 'spark' | 'dust' | 'block';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  height: number;
  color: string;
  strokeColor?: string;
  alpha: number;
  age: number;
  life: number;
  gravity: number;
  drag: number;
  rotation: number;
  vRotation: number;
  kind: ParticleKind;
}

interface PlacedBrick {
  x: number;
  y: number;
  w: number;
  h: number;
  age: number;
  life: number;
}

interface ShockRing {
  x: number;
  y: number;
  age: number;
  life: number;
  maxRadius: number;
  color: string;
}

const LINES: LineDefinition[] = [
  {
    id: 'welcome',
    text: 'PROFESSIONAL',
    colorClass: 'text-[var(--color-navy-primary)]',
    wireframeClass: 'arch-wireframe-navy',
    sizeClass: 'text-[clamp(2.2rem,7.2vw,6.1rem)] tracking-[0.02em]',
    elevationLabel: 'LVL 03 · +240',
  },
  {
    id: 'tomy',
    text: 'CERTIFIED',
    colorClass: 'text-[var(--color-navy-primary)]',
    wireframeClass: 'arch-wireframe-navy',
    sizeClass: 'text-[clamp(1.9rem,6.3vw,5.1rem)] tracking-[0.02em]',
    elevationLabel: 'LVL 02 · +120',
  },
  {
    id: 'portfolio',
    text: 'PORTFOLIO',
    colorClass: 'text-[var(--color-orange-primary)]',
    wireframeClass: 'arch-wireframe-orange',
    sizeClass: 'text-[clamp(2.25rem,7.7vw,6.55rem)] tracking-[0.015em]',
    elevationLabel: 'LVL 01 · BASE',
    isFoundation: true,
  },
];

// Timeline constants (seconds)
const STAGE1_END = 0.6;
const SCAFFOLD_FADE_START = 2.14;
const SCAFFOLD_FADE_DURATION = 0.42;
const CTA_REVEAL_START = 1.82;
const CTA_REVEAL_DURATION = 0.42;
const GRID_STEP = 36;
const MAX_PARTICLES = 240;

const COLORS = {
  navy: '#172033',
  orange: '#C96B20',
  slate: '#81766A',
};

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function easeOutCubic(t: number): number {
  const u = 1 - clamp(t, 0, 1);
  return 1 - u * u * u;
}

function easeInOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutBack(t: number): number {
  const x = clamp(t, 0, 1);
  const c1 = 1.35;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function createInitialPhysics(landed: boolean): LetterPhysics {
  return {
    landed,
    y: 0,
    vy: 0,
    scaleX: 1,
    vScaleX: 0,
    scaleY: 1,
    vScaleY: 0,
    rotZ: 0,
    vRotZ: 0,
    hx: 0,
    hy: 0,
    hRotX: 0,
    hRotY: 0,
    hScale: 1,
    wireFlash: 0,
    boxFlash: 0,
    hoverAlpha: 0,
  };
}

function buildLetterBlueprints(): {
  blueprints: LetterBlueprint[];
  lineTokens: Array<Array<{ char: string; letterIndex: number | null }>>;
} {
  const blueprints: LetterBlueprint[] = [];
  const lineTokens: Array<Array<{ char: string; letterIndex: number | null }>> = [];

  const tomyModes: EntranceMode[] = [
    'crane-drop',
    'block-stack',
    'block-stack',
    'crane-drop',
  ];
  const welcomeModes: EntranceMode[] = [
    'beam-slide-left',
    'crane-drop',
    'block-stack',
    'crane-drop',
    'block-stack',
    'crane-drop',
    'beam-slide-right',
  ];

  LINES.forEach((line, lineIndex) => {
    const tokens: Array<{ char: string; letterIndex: number | null }> = [];
    let nonSpaceIdx = 0;

    for (let i = 0; i < line.text.length; i++) {
      const ch = line.text[i];
      if (ch === ' ') {
        tokens.push({ char: ' ', letterIndex: null });
        continue;
      }

      const idx = blueprints.length;
      let startSec = 0.6;
      let durationSec = 0.24;
      let mode: EntranceMode = 'foundation-drop';

      if (line.id === 'portfolio') {
        // Stage 2A: Heavy orange foundation drops first (0.60s - 1.18s)
        startSec = 0.6 + nonSpaceIdx * 0.042;
        durationSec = 0.23;
        mode = 'foundation-drop';
      } else if (line.id === 'tomy') {
        // Stage 2B: Mid-structure crane-drop & segmented block-stacking (1.12s - 1.66s)
        startSec = 1.12 + nonSpaceIdx * 0.095;
        durationSec = 0.26;
        mode = tomyModes[nonSpaceIdx % tomyModes.length];
      } else {
        // Stage 2C: Upper crown superstructure (1.50s - 2.14s)
        startSec = 1.5 + nonSpaceIdx * 0.064;
        durationSec = 0.25;
        mode = welcomeModes[nonSpaceIdx % welcomeModes.length];
      }

      blueprints.push({
        index: idx,
        lineId: line.id,
        lineIndex,
        char: ch,
        startSec,
        durationSec,
        mode,
        isFoundation: Boolean(line.isFoundation),
      });

      tokens.push({ char: ch, letterIndex: idx });
      nonSpaceIdx += 1;
    }

    lineTokens.push(tokens);
  });

  return { blueprints, lineTokens };
}

function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const HeroEntrance: React.FC<HeroEntranceProps> = ({
  onEnterPortfolio,
  replaySignal = 0,
}) => {
  const { blueprints, lineTokens } = useMemo(() => buildLetterBlueprints(), []);

  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctaWrapRef = useRef<HTMLDivElement | null>(null);
  const lineRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const stageRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const glyphRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const wireframeRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const boxRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const animRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const reducedMotionRef = useRef<boolean>(getPrefersReducedMotion());

  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });
  const lineRectsRef = useRef<Array<RectBox | null>>([null, null, null]);
  const letterRectsRef = useRef<Array<RectBox | null>>(
    Array.from({ length: blueprints.length }, () => null),
  );
  const physicsRef = useRef<LetterPhysics[]>(
    blueprints.map(() => createInitialPhysics(reducedMotionRef.current)),
  );

  const particlesRef = useRef<Particle[]>([]);
  const bricksRef = useRef<PlacedBrick[]>([]);
  const ringsRef = useRef<ShockRing[]>([]);
  const foundationImpactRef = useRef<number>(0);

  const pointerRef = useRef({
    x: -9999,
    y: -9999,
    active: false,
    overCta: false,
    pointerType: 'mouse',
  });

  const hammerRef = useRef({
    x: 0,
    y: 0,
    initialized: false,
    opacity: 0,
    swing: 0, // 0 = idle, >0..1 = strike animation progress
  });

  const pushParticles = useCallback((items: Particle[]) => {
    const arr = particlesRef.current;
    for (let i = 0; i < items.length; i++) {
      arr.push(items[i]);
    }
    if (arr.length > MAX_PARTICLES) {
      arr.splice(0, arr.length - MAX_PARTICLES);
    }
  }, []);

  const spawnFoundationDust = useCallback(
    (rect: RectBox) => {
      const items: Particle[] = [];
      const baseY = rect.bottom - 2;
      const spreadX = Math.max(rect.w * 0.42, 10);

      // Orange architectural sparks (#EA580C)
      for (let i = 0; i < 6; i++) {
        const angle = -Math.PI * (0.12 + Math.random() * 0.76);
        const speed = 75 + Math.random() * 145;
        items.push({
          x: rect.cx + (Math.random() - 0.5) * spreadX,
          y: baseY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 25,
          size: 2.2 + Math.random() * 2.2,
          height: 2.2 + Math.random() * 2.2,
          color: COLORS.orange,
          alpha: 1,
          age: 0,
          life: 0.42 + Math.random() * 0.28,
          gravity: 480,
          drag: 0.96,
          rotation: Math.random() * Math.PI,
          vRotation: (Math.random() - 0.5) * 10,
          kind: 'spark',
        });
      }

      // Slate mortar/concrete dust puffs (#94A3B8)
      for (let i = 0; i < 6; i++) {
        const dir = i % 2 === 0 ? -1 : 1;
        items.push({
          x: rect.cx + (Math.random() - 0.5) * spreadX,
          y: baseY,
          vx: dir * (22 + Math.random() * 72),
          vy: -(12 + Math.random() * 44),
          size: 4 + Math.random() * 5,
          height: 4 + Math.random() * 5,
          color: COLORS.slate,
          alpha: 0.62,
          age: 0,
          life: 0.52 + Math.random() * 0.34,
          gravity: 35,
          drag: 0.93,
          rotation: 0,
          vRotation: 0,
          kind: 'dust',
        });
      }

      pushParticles(items);
    },
    [pushParticles],
  );

  const spawnLockSparks = useCallback(
    (rect: RectBox, accentColor: string) => {
      const items: Particle[] = [];
      for (let i = 0; i < 5; i++) {
        const cornerX = i % 2 === 0 ? rect.x + 2 : rect.right - 2;
        const cornerY = rect.bottom - 3;
        const angle = -Math.PI * (0.1 + Math.random() * 0.8);
        const speed = 45 + Math.random() * 90;
        items.push({
          x: cornerX,
          y: cornerY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 2 + Math.random() * 1.8,
          height: 2 + Math.random() * 1.8,
          color: i % 3 === 0 ? COLORS.slate : accentColor,
          alpha: 0.95,
          age: 0,
          life: 0.32 + Math.random() * 0.22,
          gravity: 360,
          drag: 0.95,
          rotation: Math.random() * Math.PI,
          vRotation: (Math.random() - 0.5) * 9,
          kind: 'spark',
        });
      }
      pushParticles(items);
    },
    [pushParticles],
  );

  const spawnRenovationBurst = useCallback(
    (cx: number, cy: number, isOrange: boolean) => {
      const items: Particle[] = [];

      // Crisp sparks (#EA580C & #0F172A)
      for (let i = 0; i < 11; i++) {
        const angle = (Math.PI * 2 * i) / 11 + (Math.random() - 0.5) * 0.35;
        const speed = 95 + Math.random() * 170;
        items.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 45,
          size: 2.4 + Math.random() * 2.2,
          height: 2.4 + Math.random() * 2.2,
          color: i % 3 === 0 ? COLORS.slate : COLORS.orange,
          alpha: 1,
          age: 0,
          life: 0.45 + Math.random() * 0.3,
          gravity: 520,
          drag: 0.95,
          rotation: Math.random() * Math.PI,
          vRotation: (Math.random() - 0.5) * 12,
          kind: 'spark',
        });
      }

      // Dust puffs (#94A3B8)
      for (let i = 0; i < 5; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 25 + Math.random() * 55;
        items.push({
          x: cx + (Math.random() - 0.5) * 16,
          y: cy + (Math.random() - 0.5) * 16,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 18,
          size: 5 + Math.random() * 5,
          height: 5 + Math.random() * 5,
          color: COLORS.slate,
          alpha: 0.55,
          age: 0,
          life: 0.5 + Math.random() * 0.3,
          gravity: 20,
          drag: 0.92,
          rotation: 0,
          vRotation: 0,
          kind: 'dust',
        });
      }

      // Miniature tumbling construction blocks/bricks
      for (let i = 0; i < 6; i++) {
        const angle = -Math.PI * (0.15 + Math.random() * 0.7);
        const speed = 90 + Math.random() * 150;
        const w = 5 + Math.random() * 5;
        const h = 4 + Math.random() * 3.5;
        const blockIsOrange = isOrange ? i % 3 !== 0 : i % 2 === 0;
        items.push({
          x: cx + (Math.random() - 0.5) * 14,
          y: cy + (Math.random() - 0.5) * 10,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 65,
          size: w,
          height: h,
          color: blockIsOrange ? COLORS.orange : COLORS.navy,
          strokeColor: blockIsOrange ? '#FFFDF7' : COLORS.orange,
          alpha: 0.95,
          age: 0,
          life: 0.62 + Math.random() * 0.3,
          gravity: 610,
          drag: 0.985,
          rotation: Math.random() * Math.PI,
          vRotation: (Math.random() - 0.5) * 14,
          kind: 'block',
        });
      }

      pushParticles(items);

      ringsRef.current.push({
        x: cx,
        y: cy,
        age: 0,
        life: 0.42,
        maxRadius: 48,
        color: isOrange ? COLORS.orange : COLORS.navy,
      });
      if (ringsRef.current.length > 16) {
        ringsRef.current.shift();
      }
    },
    [pushParticles],
  );

  // Measure DOM boxes safely relative to sectionRef (outer untransformed wrappers only)
  const measureGeometry = useCallback(() => {
    const section = sectionRef.current;
    if (!section) return;
    const sRect = section.getBoundingClientRect();
    if (sRect.width <= 0 || sRect.height <= 0) return;

    for (let i = 0; i < LINES.length; i++) {
      const el = lineRefs.current[i];
      if (!el) {
        lineRectsRef.current[i] = null;
        continue;
      }
      const r = el.getBoundingClientRect();
      const x = r.left - sRect.left;
      const y = r.top - sRect.top;
      lineRectsRef.current[i] = {
        x,
        y,
        w: r.width,
        h: r.height,
        cx: x + r.width * 0.5,
        cy: y + r.height * 0.5,
        right: x + r.width,
        bottom: y + r.height,
      };
    }

    for (let i = 0; i < blueprints.length; i++) {
      const el = stageRefs.current[i];
      if (!el) {
        letterRectsRef.current[i] = null;
        continue;
      }
      const r = el.getBoundingClientRect();
      const x = r.left - sRect.left;
      const y = r.top - sRect.top;
      letterRectsRef.current[i] = {
        x,
        y,
        w: r.width,
        h: r.height,
        cx: x + r.width * 0.5,
        cy: y + r.height * 0.5,
        right: x + r.width,
        bottom: y + r.height,
      };
    }
  }, [blueprints.length]);

  const resetEntranceAnimation = useCallback(() => {
    const isReduced = reducedMotionRef.current;
    startTimeRef.current = isReduced ? performance.now() - 10000 : performance.now();
    foundationImpactRef.current = 0;
    particlesRef.current = [];
    bricksRef.current = [];
    ringsRef.current = [];

    for (let i = 0; i < blueprints.length; i++) {
      physicsRef.current[i] = createInitialPhysics(isReduced);
      const glyphEl = glyphRefs.current[i];
      if (glyphEl) {
        glyphEl.style.opacity = isReduced ? '1' : '0';
        glyphEl.style.transform = 'none';
      }
      const wireEl = wireframeRefs.current[i];
      if (wireEl) {
        wireEl.style.opacity = '0';
        wireEl.style.transform = 'none';
      }
      const boxEl = boxRefs.current[i];
      if (boxEl) {
        boxEl.style.opacity = '0';
      }
    }

    const ctaEl = ctaWrapRef.current;
    if (ctaEl) {
      ctaEl.style.opacity = isReduced ? '1' : '0';
      ctaEl.style.transform = isReduced ? 'translate3d(0, 0, 0)' : 'translate3d(0, 14px, 0)';
    }

    measureGeometry();
  }, [blueprints.length, measureGeometry]);

  // Initialize hidden state synchronously before first paint (without JSX style props that reset on re-render)
  useLayoutEffect(() => {
    resetEntranceAnimation();
  }, [resetEntranceAnimation]);

  // Sync prefers-reduced-motion changes dynamically without causing re-renders
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;

    const onChange = (event: MediaQueryListEvent) => {
      reducedMotionRef.current = event.matches;
      resetEntranceAnimation();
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
  }, [resetEntranceAnimation]);

  // Trigger clean replay when top-left hammer button is clicked
  const prevReplayRef = useRef<number>(replaySignal);
  useEffect(() => {
    if (replaySignal !== prevReplayRef.current) {
      prevReplayRef.current = replaySignal;
      resetEntranceAnimation();
    }
  }, [replaySignal, resetEntranceAnimation]);

  // Renovation/reinforcement micro-interaction on clicking/tapping any letter
  const handleLetterClick = useCallback(
    (letterIndex: number, e: React.MouseEvent | React.KeyboardEvent) => {
      e.stopPropagation();
      const bp = blueprints[letterIndex];
      const phys = physicsRef.current[letterIndex];
      if (!bp || !phys) return;

      // Ensure geometry is fresh
      measureGeometry();
      const rect = letterRectsRef.current[letterIndex];

      // Trigger hammer strike if mouse pointer is active
      if (pointerRef.current.pointerType !== 'touch') {
        hammerRef.current.swing = 0.001;
      }

      if (reducedMotionRef.current) {
        phys.wireFlash = 0.9;
        phys.boxFlash = 0.9;
        if (rect) {
          spawnRenovationBurst(rect.cx, rect.cy, bp.isFoundation);
        }
        return;
      }

      // Energetic bounce + squash/stretch + wireframe flash
      phys.landed = true;
      phys.vy = -340;
      phys.scaleX = 1.18;
      phys.scaleY = 0.78;
      phys.vScaleX = -2.6;
      phys.vScaleY = 3.4;
      phys.vRotZ = (Math.random() > 0.5 ? 1 : -1) * (58 + Math.random() * 44);
      phys.wireFlash = 1.0;
      phys.boxFlash = 1.0;

      // Sympathetic ripple on immediate neighbors on the same line
      const neighbors = [letterIndex - 1, letterIndex + 1];
      for (const nIdx of neighbors) {
        const nBp = blueprints[nIdx];
        const nPhys = physicsRef.current[nIdx];
        if (nBp && nPhys && nBp.lineIndex === bp.lineIndex && nPhys.landed) {
          nPhys.vy -= 110;
          nPhys.scaleY = Math.min(nPhys.scaleY, 0.93);
          nPhys.scaleX = Math.max(nPhys.scaleX, 1.05);
          nPhys.wireFlash = Math.max(nPhys.wireFlash, 0.35);
        }
      }

      if (rect) {
        spawnRenovationBurst(rect.cx, rect.cy, bp.isFoundation);
      }
    },
    [blueprints, measureGeometry, spawnRenovationBurst],
  );

  // Main unified rAF animation, blueprint canvas, physics, and interaction loop
  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;

    // Hentikan kerja canvas saat hero sudah di luar layar, supaya scroll di bawahnya tetap ringan.
    let heroVisible = true;
    let heroObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      heroObserver = new IntersectionObserver(
        ([entry]) => {
          heroVisible = entry.isIntersecting;
        },
        { rootMargin: '80px 0px 80px 0px' },
      );
      heroObserver.observe(section);
    }
    let resizeObserver: ResizeObserver | null = null;

    const syncCanvasSize = () => {
      if (cancelled) return;
      const s = sectionRef.current;
      const c = canvasRef.current;
      if (!s || !c) return;

      const width = s.clientWidth || window.innerWidth;
      const height = s.clientHeight || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (
        sizeRef.current.width !== width ||
        sizeRef.current.height !== height ||
        sizeRef.current.dpr !== dpr
      ) {
        sizeRef.current = { width, height, dpr };
        c.width = Math.max(1, Math.floor(width * dpr));
        c.height = Math.max(1, Math.floor(height * dpr));
      }
      measureGeometry();
    };

    syncCanvasSize();
    resetEntranceAnimation();

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        syncCanvasSize();
      });
      resizeObserver.observe(section);
    }
    window.addEventListener('resize', syncCanvasSize, { passive: true });

    // Re-measure once Google Fonts finish loading so bounding boxes & particles lock cleanly
    if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) {
          measureGeometry();
        }
      });
    }

    const updatePointerFromEvent = (e: PointerEvent) => {
      const s = sectionRef.current;
      if (!s) return;
      const rect = s.getBoundingClientRect();
      pointerRef.current.x = e.clientX - rect.left;
      pointerRef.current.y = e.clientY - rect.top;
      pointerRef.current.pointerType = e.pointerType || 'mouse';
      pointerRef.current.active = true;

      if (!hammerRef.current.initialized && pointerRef.current.pointerType !== 'touch') {
        hammerRef.current.x = pointerRef.current.x;
        hammerRef.current.y = pointerRef.current.y - 34;
        hammerRef.current.initialized = true;
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      updatePointerFromEvent(e);
    };

    const handlePointerDown = (e: PointerEvent) => {
      updatePointerFromEvent(e);
      if (pointerRef.current.pointerType !== 'touch') {
        hammerRef.current.swing = 0.001;
      }

      // Only spawn background blueprint brick if clicking open grid (not letters or buttons)
      const target = e.target as HTMLElement | null;
      const clickedInteractive =
        target &&
        (target.closest('button') ||
          target.closest('a') ||
          target.closest('[data-arch-letter="true"]'));

      if (!clickedInteractive && !reducedMotionRef.current) {
        const px = pointerRef.current.x;
        const py = pointerRef.current.y;
        const snapX = Math.round(px / GRID_STEP) * GRID_STEP;
        const snapY = Math.round(py / GRID_STEP) * GRID_STEP;
        bricksRef.current.push({
          x: snapX - 11,
          y: snapY - 11,
          w: 22,
          h: 22,
          age: 0,
          life: 3.6,
        });
        if (bricksRef.current.length > 18) {
          bricksRef.current.shift();
        }

        ringsRef.current.push({
          x: px,
          y: py,
          age: 0,
          life: 0.36,
          maxRadius: 34,
          color: COLORS.orange,
        });

        const sparks: Particle[] = [];
        for (let i = 0; i < 6; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 50 + Math.random() * 90;
          sparks.push({
            x: px,
            y: py,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 25,
            size: 2 + Math.random() * 1.8,
            height: 2 + Math.random() * 1.8,
            color: i % 2 === 0 ? COLORS.orange : COLORS.slate,
            alpha: 0.9,
            age: 0,
            life: 0.35 + Math.random() * 0.2,
            gravity: 340,
            drag: 0.95,
            rotation: 0,
            vRotation: 0,
            kind: 'spark',
          });
        }
        pushParticles(sparks);
      }
    };

    const handlePointerLeave = () => {
      pointerRef.current.active = false;
      pointerRef.current.overCta = false;
    };

    section.addEventListener('pointermove', handlePointerMove, { passive: true });
    section.addEventListener('pointerdown', handlePointerDown, { passive: true });
    section.addEventListener('pointerleave', handlePointerLeave);

    // Helper: draw a crisp crosshair at (x, y)
    const drawCrosshair = (
      context: CanvasRenderingContext2D,
      x: number,
      y: number,
      arm: number,
      color: string,
      alpha: number,
    ) => {
      if (alpha <= 0.01) return;
      context.save();
      context.globalAlpha = alpha;
      context.strokeStyle = color;
      context.lineWidth = 1.25;
      context.beginPath();
      context.moveTo(x - arm, y);
      context.lineTo(x + arm, y);
      context.moveTo(x, y - arm);
      context.lineTo(x, y + arm);
      context.stroke();
      context.restore();
    };

    // Helper: draw L-bracket corner mark
    const drawCornerBracket = (
      context: CanvasRenderingContext2D,
      x: number,
      y: number,
      dx: number,
      dy: number,
      len: number,
      color: string,
      alpha: number,
    ) => {
      if (alpha <= 0.01) return;
      context.save();
      context.globalAlpha = alpha;
      context.strokeStyle = color;
      context.lineWidth = 1.6;
      context.beginPath();
      context.moveTo(x + dx * len, y);
      context.lineTo(x, y);
      context.lineTo(x, y + dy * len);
      context.stroke();
      context.restore();
    };

    let lastFrameTime = performance.now();

    const animate = (now: number) => {
      if (cancelled) return;

      if (!heroVisible) {
        lastFrameTime = now;
        animRef.current = requestAnimationFrame(animate);
        return;
      }

      // Clamp dt to prevent spring explosion on background tab resume
      const dt = Math.min(Math.max((now - lastFrameTime) / 1000, 0.001), 0.05);
      lastFrameTime = now;

      const isReduced = reducedMotionRef.current;
      const elapsed = isReduced ? 10 : Math.max(0, (now - startTimeRef.current) / 1000);

      const { width, height, dpr } = sizeRef.current;
      if (width <= 0 || height <= 0) {
        animRef.current = requestAnimationFrame(animate);
        return;
      }

      // Compute stage envelopes
      const blueprintDraw = isReduced ? 0 : easeOutCubic(elapsed / 0.56);
      const scaffoldFade = isReduced
        ? 0
        : elapsed < SCAFFOLD_FADE_START
          ? 1
          : 1 - easeInOutCubic((elapsed - SCAFFOLD_FADE_START) / SCAFFOLD_FADE_DURATION);
      const blueprintAlpha = isReduced
        ? 0
        : clamp(elapsed / 0.14, 0, 1) * scaffoldFade;

      // Decay foundation impact glow
      if (foundationImpactRef.current > 0) {
        foundationImpactRef.current = Math.max(0, foundationImpactRef.current - dt * 2.8);
      }

      // Update CTA reveal cleanly
      const ctaEl = ctaWrapRef.current;
      if (ctaEl) {
        if (isReduced) {
          ctaEl.style.opacity = '1';
          ctaEl.style.transform = 'translate3d(0, 0, 0)';
        } else {
          const ctaP = easeOutCubic((elapsed - CTA_REVEAL_START) / CTA_REVEAL_DURATION);
          ctaEl.style.opacity = ctaP.toFixed(3);
          ctaEl.style.transform = `translate3d(0, ${((1 - ctaP) * 14).toFixed(2)}px, 0)`;
        }
      }

      // Track active crane cables for canvas rendering in Stage 2
      const activeCables: Array<{
        x: number;
        topY: number;
        hookY: number;
        alpha: number;
      }> = [];

      const pointer = pointerRef.current;
      const hoverRadius = clamp(width * 0.14, 115, 185);
      const dropDistance = clamp(height * 0.16, 75, 130);
      const slideDistance = clamp(width * 0.045, 24, 48);

      // Update per-letter entrance + hover + renovation spring physics
      for (let i = 0; i < blueprints.length; i++) {
        const bp = blueprints[i];
        const phys = physicsRef.current[i];
        const glyphEl = glyphRefs.current[i];
        const wireEl = wireframeRefs.current[i];
        const boxEl = boxRefs.current[i];
        const rect = letterRectsRef.current[i];

        if (!phys || !glyphEl) continue;

        let entranceX = 0;
        let entranceY = 0;
        let entranceScaleX = 1;
        let entranceScaleY = 1;
        let entranceOpacity = 1;
        let ghostBlueprintOpacity = 0;

        if (!isReduced) {
          if (elapsed < bp.startSec) {
            // Stage 1: hidden solid glyph, faint blueprint ghost wireframe inside grid
            entranceOpacity = 0;
            const ghostIn = clamp((elapsed - 0.2 - bp.lineIndex * 0.05) / 0.28, 0, 1);
            ghostBlueprintOpacity = ghostIn * scaffoldFade * (bp.isFoundation ? 0.42 : 0.3);
          } else {
            const localT = (elapsed - bp.startSec) / bp.durationSec;

            if (localT < 1) {
              const p = clamp(localT, 0, 1);
              ghostBlueprintOpacity = (1 - p) * 0.35;

              if (bp.mode === 'foundation-drop') {
                // Heavy gravity acceleration onto base datum
                const fall = Math.pow(p, 2.25);
                entranceY = -dropDistance * (1 - fall);
                entranceOpacity = clamp(p * 3.4, 0, 1);
                entranceScaleX = 1 - 0.06 * (1 - fall);
                entranceScaleY = 1 + 0.08 * (1 - fall);
              } else if (bp.mode === 'crane-drop') {
                // Hoisted straight down on vertical steel cable
                const ease = easeOutCubic(p);
                entranceY = -(dropDistance * 0.78) * (1 - ease);
                entranceOpacity = clamp(p * 2.8, 0, 1);
                if (rect) {
                  activeCables.push({
                    x: rect.cx,
                    topY: Math.max(56, rect.y - dropDistance * 0.95),
                    hookY: rect.y + entranceY + 4,
                    alpha: clamp(1 - Math.max(0, (p - 0.82) / 0.18), 0, 1),
                  });
                }
              } else if (bp.mode === 'block-stack') {
                // Segmented bottom-to-top masonry/steel block stacking reveal
                const step = p < 0.45 ? easeOutCubic(p / 0.45) * 0.55 : 0.55 + easeOutBack((p - 0.45) / 0.55) * 0.45;
                const clampedStep = clamp(step, 0, 1.04);
                entranceY = 26 * (1 - clamp(clampedStep, 0, 1));
                entranceScaleY = 0.26 + 0.74 * clampedStep;
                entranceScaleX = 1.08 - 0.08 * clamp(clampedStep, 0, 1);
                entranceOpacity = clamp(p * 3.0, 0, 1);
              } else if (bp.mode === 'beam-slide-left' || bp.mode === 'beam-slide-right') {
                const dir = bp.mode === 'beam-slide-left' ? -1 : 1;
                const ease = easeOutCubic(p);
                entranceX = dir * slideDistance * (1 - ease);
                entranceY = -12 * (1 - ease);
                entranceOpacity = clamp(p * 2.8, 0, 1);
              }
            } else {
              // Lock-in impact frame
              if (!phys.landed) {
                phys.landed = true;
                if (bp.isFoundation) {
                  phys.vy = -125;
                  phys.scaleY = 0.82;
                  phys.scaleX = 1.12;
                  phys.vScaleY = 2.6;
                  phys.vScaleX = -2.2;
                  phys.wireFlash = 0.5;
                  foundationImpactRef.current = 1;
                  if (rect) {
                    spawnFoundationDust(rect);
                  }
                } else {
                  phys.vy = -68;
                  phys.scaleY = 0.9;
                  phys.scaleX = 1.07;
                  phys.vScaleY = 1.8;
                  phys.vScaleX = -1.5;
                  phys.wireFlash = 0.65;
                  if (rect) {
                    spawnLockSparks(rect, COLORS.orange);
                  }
                }
              }
            }
          }
        } else {
          phys.landed = true;
        }

        // Update spring physics for vertical bounce, squash/stretch, rotation
        const kPos = 250;
        const dPos = 15;
        phys.vy += (-kPos * phys.y - dPos * phys.vy) * dt;
        phys.y += phys.vy * dt;
        if (Math.abs(phys.y) < 0.04 && Math.abs(phys.vy) < 0.2) {
          phys.y = 0;
          phys.vy = 0;
        }

        const kScale = 230;
        const dScale = 14;
        phys.vScaleX += (-kScale * (phys.scaleX - 1) - dScale * phys.vScaleX) * dt;
        phys.scaleX += phys.vScaleX * dt;
        phys.vScaleY += (-kScale * (phys.scaleY - 1) - dScale * phys.vScaleY) * dt;
        phys.scaleY += phys.vScaleY * dt;

        const kRot = 210;
        const dRot = 13;
        phys.vRotZ += (-kRot * phys.rotZ - dRot * phys.vRotZ) * dt;
        phys.rotZ += phys.vRotZ * dt;
        if (Math.abs(phys.rotZ) < 0.03 && Math.abs(phys.vRotZ) < 0.2) {
          phys.rotZ = 0;
          phys.vRotZ = 0;
        }

        // Stage 3: localized architectural magnetic & 3D tilt hover response
        let targetHx = 0;
        let targetHy = 0;
        let targetRotX = 0;
        let targetRotY = 0;
        let targetHScale = 1;
        let targetHoverAlpha = 0;

        if (
          !isReduced &&
          phys.landed &&
          pointer.active &&
          !pointer.overCta &&
          pointer.pointerType !== 'touch' &&
          rect
        ) {
          const dx = pointer.x - rect.cx;
          const dy = pointer.y - rect.cy;
          const dist = Math.hypot(dx, dy);

          if (dist < hoverRadius) {
            const falloff = Math.pow(1 - dist / hoverRadius, 1.55);
            const nx = dx / hoverRadius;
            const ny = dy / hoverRadius;

            targetHx = nx * 7.5 * falloff;
            targetHy = ny * 5 * falloff - 4.5 * falloff;
            targetRotY = nx * 18 * falloff;
            targetRotX = -ny * 16 * falloff;
            targetHScale = 1 + 0.045 * falloff;

            const directHitRadius = Math.max(rect.w, rect.h) * 0.62;
            if (dist < directHitRadius) {
              targetHoverAlpha = clamp(1 - dist / directHitRadius, 0, 1) * 0.85;
            }
          }
        }

        const lerpRate = 1 - Math.exp(-13 * dt);
        phys.hx += (targetHx - phys.hx) * lerpRate;
        phys.hy += (targetHy - phys.hy) * lerpRate;
        phys.hRotX += (targetRotX - phys.hRotX) * lerpRate;
        phys.hRotY += (targetRotY - phys.hRotY) * lerpRate;
        phys.hScale += (targetHScale - phys.hScale) * lerpRate;
        phys.hoverAlpha += (targetHoverAlpha - phys.hoverAlpha) * lerpRate;

        // Decay wireframe & renovation box flashes
        if (phys.wireFlash > 0) {
          phys.wireFlash = Math.max(0, phys.wireFlash - dt * 2.1);
        }
        if (phys.boxFlash > 0) {
          phys.boxFlash = Math.max(0, phys.boxFlash - dt * 1.9);
        }

        // Compose final GPU transform for glyph
        const finalX = entranceX + phys.hx;
        const finalY = entranceY + phys.y + phys.hy;
        const finalScaleX = clamp(entranceScaleX * phys.scaleX * phys.hScale, 0.2, 1.45);
        const finalScaleY = clamp(entranceScaleY * phys.scaleY * phys.hScale, 0.2, 1.45);

        glyphEl.style.opacity = entranceOpacity.toFixed(3);
        if (
          Math.abs(finalX) > 0.01 ||
          Math.abs(finalY) > 0.01 ||
          Math.abs(phys.hRotX) > 0.01 ||
          Math.abs(phys.hRotY) > 0.01 ||
          Math.abs(phys.rotZ) > 0.01 ||
          Math.abs(finalScaleX - 1) > 0.001 ||
          Math.abs(finalScaleY - 1) > 0.001
        ) {
          glyphEl.style.transform = `translate3d(${finalX.toFixed(2)}px, ${finalY.toFixed(2)}px, 0) rotateX(${phys.hRotX.toFixed(2)}deg) rotateY(${phys.hRotY.toFixed(2)}deg) rotateZ(${phys.rotZ.toFixed(2)}deg) scale3d(${finalScaleX.toFixed(4)}, ${finalScaleY.toFixed(4)}, 1)`;
        } else {
          glyphEl.style.transform = 'none';
        }

        // Update wireframe overlay (Stage 1 blueprint ghost OR Stage 3 click renovation flash)
        if (wireEl) {
          const wAlpha = Math.max(ghostBlueprintOpacity, phys.wireFlash * 0.95);
          wireEl.style.opacity = wAlpha.toFixed(3);
          if (phys.wireFlash > 0.01) {
            const expand = 1 + phys.wireFlash * 0.09;
            wireEl.style.transform = `translate3d(${finalX.toFixed(2)}px, ${finalY.toFixed(2)}px, 0) rotateZ(${phys.rotZ.toFixed(2)}deg) scale3d(${(finalScaleX * expand).toFixed(4)}, ${(finalScaleY * expand).toFixed(4)}, 1)`;
          } else {
            wireEl.style.transform = 'none';
          }
        }

        // Update per-letter dashed architectural frame on hover / click renovation
        if (boxEl) {
          const bAlpha = Math.max(phys.boxFlash, phys.hoverAlpha * 0.65);
          boxEl.style.opacity = bAlpha.toFixed(3);
        }
      }

      // ================================================================
      // CANVAS RENDERING
      // ================================================================
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      // 1. Cream drafting grid (minor + major architectural grid)
      const majorStep = GRID_STEP * 4;
      ctx.lineWidth = 1;

      // Minor grid lines (warm amber-orange tint matching cream aesthetic)
      ctx.strokeStyle = 'rgba(201, 107, 32, 0.055)';
      ctx.beginPath();
      for (let x = 0; x <= width; x += GRID_STEP) {
        if (x % majorStep === 0) continue;
        const px = x + 0.5;
        ctx.moveTo(px, 0);
        ctx.lineTo(px, height);
      }
      for (let y = 0; y <= height; y += GRID_STEP) {
        if (y % majorStep === 0) continue;
        const py = y + 0.5;
        ctx.moveTo(0, py);
        ctx.lineTo(width, py);
      }
      ctx.stroke();

      // Major structural grid lines
      ctx.strokeStyle = 'rgba(23, 32, 51, 0.050)';
      ctx.beginPath();
      for (let x = 0; x <= width; x += majorStep) {
        const px = x + 0.5;
        ctx.moveTo(px, 0);
        ctx.lineTo(px, height);
      }
      for (let y = 0; y <= height; y += majorStep) {
        const py = y + 0.5;
        ctx.moveTo(0, py);
        ctx.lineTo(width, py);
      }
      ctx.stroke();

      // 2. Stage 3 Cursor-localized blueprint grid illumination
      if (!isReduced && pointer.active && pointer.pointerType !== 'touch') {
        const glowR = 200;
        const minX = Math.max(0, Math.floor((pointer.x - glowR) / GRID_STEP) * GRID_STEP);
        const maxX = Math.min(width, Math.ceil((pointer.x + glowR) / GRID_STEP) * GRID_STEP);
        const minY = Math.max(0, Math.floor((pointer.y - glowR) / GRID_STEP) * GRID_STEP);
        const maxY = Math.min(height, Math.ceil((pointer.y + glowR) / GRID_STEP) * GRID_STEP);

        // Soft warm radial architectural lamp behind cursor
        const radial = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          0,
          pointer.x,
          pointer.y,
          glowR,
        );
        radial.addColorStop(0, 'rgba(201, 107, 32, 0.08)');
        radial.addColorStop(0.55, 'rgba(201, 107, 32, 0.025)');
        radial.addColorStop(1, 'rgba(201, 107, 32, 0)');
        ctx.fillStyle = radial;
        ctx.fillRect(minX - GRID_STEP, minY - GRID_STEP, maxX - minX + GRID_STEP * 2, maxY - minY + GRID_STEP * 2);

        // Illuminated grid segments clipped smoothly by radial falloff
        for (let gx = minX; gx <= maxX; gx += GRID_STEP) {
          const dx = Math.abs(gx - pointer.x);
          if (dx >= glowR) continue;
          const chord = Math.sqrt(glowR * glowR - dx * dx);
          const intensity = Math.pow(1 - dx / glowR, 1.4);
          const isMajor = gx % majorStep === 0;
          const grad = ctx.createLinearGradient(gx, pointer.y - chord, gx, pointer.y + chord);
          const rgb = isMajor ? '15, 23, 42' : '234, 88, 12';
          grad.addColorStop(0, `rgba(${rgb}, 0)`);
          grad.addColorStop(0.5, `rgba(${rgb}, ${(intensity * (isMajor ? 0.28 : 0.34)).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = isMajor ? 1.2 : 1;
          ctx.beginPath();
          ctx.moveTo(gx + 0.5, pointer.y - chord);
          ctx.lineTo(gx + 0.5, pointer.y + chord);
          ctx.stroke();
        }

        for (let gy = minY; gy <= maxY; gy += GRID_STEP) {
          const dy = Math.abs(gy - pointer.y);
          if (dy >= glowR) continue;
          const chord = Math.sqrt(glowR * glowR - dy * dy);
          const intensity = Math.pow(1 - dy / glowR, 1.4);
          const isMajor = gy % majorStep === 0;
          const grad = ctx.createLinearGradient(pointer.x - chord, gy, pointer.x + chord, gy);
          const rgb = isMajor ? '15, 23, 42' : '234, 88, 12';
          grad.addColorStop(0, `rgba(${rgb}, 0)`);
          grad.addColorStop(0.5, `rgba(${rgb}, ${(intensity * (isMajor ? 0.28 : 0.34)).toFixed(3)})`);
          grad.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = isMajor ? 1.2 : 1;
          ctx.beginPath();
          ctx.moveTo(pointer.x - chord, gy + 0.5);
          ctx.lineTo(pointer.x + chord, gy + 0.5);
          ctx.stroke();
        }

        // Intersection ticks near cursor
        for (let gx = minX; gx <= maxX; gx += GRID_STEP) {
          for (let gy = minY; gy <= maxY; gy += GRID_STEP) {
            const dist = Math.hypot(gx - pointer.x, gy - pointer.y);
            if (dist > 135) continue;
            const alpha = Math.pow(1 - dist / 135, 1.6) * 0.5;
            drawCrosshair(
              ctx,
              gx + 0.5,
              gy + 0.5,
              3,
              gx % majorStep === 0 || gy % majorStep === 0 ? COLORS.navy : COLORS.orange,
              alpha,
            );
          }
        }

        // Snapped blueprint reticle at nearest grid node
        const snapX = Math.round(pointer.x / GRID_STEP) * GRID_STEP + 0.5;
        const snapY = Math.round(pointer.y / GRID_STEP) * GRID_STEP + 0.5;
        ctx.save();
        ctx.strokeStyle = 'rgba(201, 107, 32, 0.32)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.arc(snapX, snapY, 9, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 3. Stage 1 & 2 Blueprint Scaffolding, Measurement Lines, Crosshairs & Dashed Bounding Boxes
      if (blueprintAlpha > 0.005) {
        const rects = lineRectsRef.current;
        const rWelcome = rects[0];
        const rTomy = rects[1];
        const rPortfolio = rects[2];

        // Vertical central plumb axis & outer scaffolding columns connecting tiers
        if (rWelcome && rPortfolio) {
          const padTop = 22;
          const padBottom = 18;
          const topY = rWelcome.y - padTop;
          const botY = rPortfolio.bottom + padBottom;
          const centerX = rPortfolio.cx;
          const axisP = easeOutCubic(elapsed / 0.48);

          // Center plumb dashed line
          ctx.save();
          ctx.globalAlpha = blueprintAlpha * 0.26;
          ctx.strokeStyle = COLORS.navy;
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 5]);
          ctx.beginPath();
          const midY = (topY + botY) * 0.5;
          const halfSpan = ((botY - topY) * 0.5) * axisP;
          ctx.moveTo(centerX, midY - halfSpan);
          ctx.lineTo(centerX, midY + halfSpan);
          ctx.stroke();

          // Outer vertical scaffolding towers aligned to PORTFOLIO base width
          const leftCol = rPortfolio.x - 16;
          const rightCol = rPortfolio.right + 16;
          ctx.globalAlpha = blueprintAlpha * 0.22;
          ctx.strokeStyle = COLORS.orange;
          ctx.setLineDash([3, 5]);
          ctx.beginPath();
          ctx.moveTo(leftCol, botY);
          ctx.lineTo(leftCol, botY - (botY - topY) * axisP);
          ctx.moveTo(rightCol, botY);
          ctx.lineTo(rightCol, botY - (botY - topY) * axisP);
          ctx.stroke();

          // Subtle architectural foundation datum beam below PORTFOLIO
          const beamExtend = clamp(width * 0.06, 20, 64);
          const datumHalf = (rPortfolio.w * 0.5 + beamExtend) * axisP;
          ctx.setLineDash([]);
          ctx.globalAlpha = blueprintAlpha * (0.45 + foundationImpactRef.current * 0.5);
          ctx.strokeStyle = COLORS.orange;
          ctx.lineWidth = 1.5 + foundationImpactRef.current * 1.4;
          ctx.beginPath();
          ctx.moveTo(centerX - datumHalf, rPortfolio.bottom + 7);
          ctx.lineTo(centerX + datumHalf, rPortfolio.bottom + 7);
          ctx.stroke();

          // Tick marks along foundation datum
          if (axisP > 0.5) {
            ctx.globalAlpha = blueprintAlpha * 0.35;
            ctx.lineWidth = 1;
            const tickSpacing = 28;
            const startTick = Math.ceil((centerX - datumHalf) / tickSpacing) * tickSpacing;
            ctx.beginPath();
            for (let tx = startTick; tx <= centerX + datumHalf; tx += tickSpacing) {
              ctx.moveTo(tx, rPortfolio.bottom + 7);
              ctx.lineTo(tx, rPortfolio.bottom + 12);
            }
            ctx.stroke();
          }
          ctx.restore();
        }

        // Per-word dashed bounding boxes, corner crosshairs & dimension leaders
        for (let i = 0; i < LINES.length; i++) {
          const r = rects[i];
          if (!r) continue;
          const isBase = LINES[i].isFoundation;
          const padX = clamp(r.h * 0.16, 10, 18);
          const padY = clamp(r.h * 0.07, 4, 8);
          const bx = r.x - padX;
          const by = r.y - padY;
          const bw = r.w + padX * 2;
          const bh = r.h + padY * 2;

          // Staggered progressive drawing (bottom-to-top blueprint drafting feel)
          const delay = (2 - i) * 0.07;
          const drawP = easeOutCubic((elapsed - delay) / 0.44);
          if (drawP <= 0) continue;

          const boxColor = isBase ? COLORS.orange : COLORS.navy;
          const accentColor = isBase ? COLORS.navy : COLORS.orange;

          ctx.save();
          ctx.globalAlpha = blueprintAlpha * (isBase ? 0.58 : 0.42);
          ctx.strokeStyle = boxColor;
          ctx.lineWidth = isBase ? 1.35 : 1.1;
          ctx.setLineDash([6, 4]);

          // Progressive 4-edge draw (top & bottom expand from left/right, sides expand vertically)
          const hLen = bw * drawP;
          const vLen = bh * drawP;
          ctx.beginPath();
          // Top edge (left -> right)
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + hLen, by);
          // Bottom edge (right -> left)
          ctx.moveTo(bx + bw, by + bh);
          ctx.lineTo(bx + bw - hLen, by + bh);
          // Left edge (bottom -> top)
          ctx.moveTo(bx, by + bh);
          ctx.lineTo(bx, by + bh - vLen);
          // Right edge (top -> bottom)
          ctx.moveTo(bx + bw, by);
          ctx.lineTo(bx + bw, by + vLen);
          ctx.stroke();
          ctx.restore();

          // Corner brackets & crosshairs pop in cleanly
          const cornerP = clamp((drawP - 0.25) / 0.75, 0, 1);
          if (cornerP > 0) {
            const bracketLen = clamp(r.h * 0.14, 7, 13) * cornerP;
            const cAlpha = blueprintAlpha * cornerP * 0.85;
            drawCornerBracket(ctx, bx, by, 1, 1, bracketLen, accentColor, cAlpha);
            drawCornerBracket(ctx, bx + bw, by, -1, 1, bracketLen, accentColor, cAlpha);
            drawCornerBracket(ctx, bx, by + bh, 1, -1, bracketLen, accentColor, cAlpha);
            drawCornerBracket(ctx, bx + bw, by + bh, -1, -1, bracketLen, accentColor, cAlpha);

            const crossArm = 4.5 * cornerP;
            drawCrosshair(ctx, bx, by, crossArm, boxColor, cAlpha * 0.75);
            drawCrosshair(ctx, bx + bw, by, crossArm, boxColor, cAlpha * 0.75);
            drawCrosshair(ctx, bx, by + bh, crossArm, boxColor, cAlpha * 0.75);
            drawCrosshair(ctx, bx + bw, by + bh, crossArm, boxColor, cAlpha * 0.75);
          }

          // Subtle horizontal extension measurement ticks & aligned elevation markers (desktop/tablet)
          if (width >= 640 && drawP > 0.55) {
            const extP = (drawP - 0.55) / 0.45;
            const extLen = 18 * extP;
            ctx.save();
            ctx.globalAlpha = blueprintAlpha * extP * 0.34;
            ctx.strokeStyle = boxColor;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(bx - 4, r.cy);
            ctx.lineTo(bx - 4 - extLen, r.cy);
            ctx.moveTo(bx + bw + 4, r.cy);
            ctx.lineTo(bx + bw + 4 + extLen, r.cy);
            ctx.stroke();

            // Draw crisp elevation tag aligned neatly outside the left scaffolding tower when space permits
            const towerLeft = rPortfolio ? rPortfolio.x - 24 : bx - 24;
            if (towerLeft > 105) {
              ctx.globalAlpha = blueprintAlpha * extP * 0.65;
              ctx.fillStyle = isBase ? COLORS.orange : COLORS.navy;
              ctx.font = '500 10px "JetBrains Mono", ui-monospace, monospace';
              ctx.textAlign = 'right';
              ctx.textBaseline = 'middle';
              ctx.fillText(LINES[i].elevationLabel, towerLeft - 8, r.cy);
            }
            ctx.restore();
          }
        }

        // Subtle diagonal scaffolding truss lines between TO MY and PORTFOLIO on wider viewports
        if (rTomy && rPortfolio && width >= 540 && blueprintDraw > 0.4) {
          const braceP = clamp((blueprintDraw - 0.4) / 0.6, 0, 1);
          ctx.save();
          ctx.globalAlpha = blueprintAlpha * braceP * 0.16;
          ctx.strokeStyle = COLORS.navy;
          ctx.lineWidth = 1;
          ctx.setLineDash([2, 4]);
          ctx.beginPath();
          ctx.moveTo(rPortfolio.x - 10, rPortfolio.y - 4);
          ctx.lineTo(
            rPortfolio.x - 10 + (rTomy.x - 10 - (rPortfolio.x - 10)) * braceP,
            rPortfolio.y - 4 + (rTomy.bottom + 4 - (rPortfolio.y - 4)) * braceP,
          );
          ctx.moveTo(rPortfolio.right + 10, rPortfolio.y - 4);
          ctx.lineTo(
            rPortfolio.right + 10 + (rTomy.right + 10 - (rPortfolio.right + 10)) * braceP,
            rPortfolio.y - 4 + (rTomy.bottom + 4 - (rPortfolio.y - 4)) * braceP,
          );
          ctx.stroke();
          ctx.restore();
        }
      }

      // 4. Live Stage 2 Crane Hoist Cables attached to descending letters
      if (activeCables.length > 0 && !isReduced) {
        ctx.save();
        for (let i = 0; i < activeCables.length; i++) {
          const cable = activeCables[i];
          if (cable.alpha <= 0.01) continue;
          ctx.globalAlpha = cable.alpha * 0.55;
          ctx.strokeStyle = COLORS.navy;
          ctx.lineWidth = 1.25;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.moveTo(cable.x, cable.topY);
          ctx.lineTo(cable.x, cable.hookY);
          ctx.stroke();

          // Tiny orange hoist hook & anchor tick
          ctx.setLineDash([]);
          ctx.globalAlpha = cable.alpha * 0.9;
          ctx.fillStyle = COLORS.orange;
          ctx.fillRect(cable.x - 3.5, cable.hookY - 3, 7, 3);
          ctx.beginPath();
          ctx.arc(cable.x, cable.topY, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 5. Ambient placed blueprint blocks (from clicking empty hero space)
      const bricks = bricksRef.current;
      for (let i = bricks.length - 1; i >= 0; i--) {
        const b = bricks[i];
        b.age += dt;
        if (b.age >= b.life) {
          bricks.splice(i, 1);
          continue;
        }
        const pop = easeOutBack(Math.min(1, b.age / 0.16));
        const fadeOut = b.age > b.life - 0.7 ? (b.life - b.age) / 0.7 : 1;
        ctx.save();
        ctx.translate(b.x + b.w * 0.5, b.y + b.h * 0.5);
        ctx.scale(pop, pop);
        ctx.globalAlpha = fadeOut * 0.85;
        ctx.fillStyle = 'rgba(201, 107, 32, 0.14)';
        ctx.strokeStyle = COLORS.orange;
        ctx.lineWidth = 1.5;
        ctx.fillRect(-b.w * 0.5, -b.h * 0.5, b.w, b.h);
        ctx.strokeRect(-b.w * 0.5, -b.h * 0.5, b.w, b.h);
        // Inner diagonal architectural hatch
        ctx.beginPath();
        ctx.moveTo(-b.w * 0.5, b.h * 0.5);
        ctx.lineTo(b.w * 0.5, -b.h * 0.5);
        ctx.strokeStyle = 'rgba(23, 32, 51, 0.22)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }

      // 6. Shock rings on impact / click
      const rings = ringsRef.current;
      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i];
        ring.age += dt;
        if (ring.age >= ring.life) {
          rings.splice(i, 1);
          continue;
        }
        const p = ring.age / ring.life;
        const r = 6 + easeOutCubic(p) * ring.maxRadius;
        ctx.save();
        ctx.globalAlpha = (1 - p) * 0.5;
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = 1.5 * (1 - p * 0.5);
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 7. Dynamic Construction Particles (sparks, dust puffs, tumbling mini-blocks)
      const particles = particlesRef.current;
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.age += dt;
        if (p.age >= p.life) {
          particles.splice(i, 1);
          continue;
        }

        const dragFactor = Math.pow(p.drag, dt * 60);
        p.vx *= dragFactor;
        p.vy = p.vy * dragFactor + p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rotation += p.vRotation * dt;

        const lifeProgress = p.age / p.life;
        const alpha = p.alpha * (1 - Math.pow(lifeProgress, 1.4));
        if (alpha <= 0.01) continue;

        ctx.save();
        ctx.globalAlpha = alpha;
        if (p.kind === 'dust') {
          const radius = p.size * (0.7 + lifeProgress * 1.15);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === 'block') {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size * 0.5, -p.height * 0.5, p.size, p.height);
          if (p.strokeColor) {
            ctx.strokeStyle = p.strokeColor;
            ctx.lineWidth = 0.8;
            ctx.strokeRect(-p.size * 0.5, -p.height * 0.5, p.size, p.height);
          }
        } else {
          // Spark streak
          ctx.translate(p.x, p.y);
          const angle = Math.atan2(p.vy, p.vx);
          ctx.rotate(angle);
          ctx.fillStyle = p.color;
          const streak = clamp(Math.hypot(p.vx, p.vy) * 0.032, p.size, 11);
          ctx.fillRect(-streak * 0.5, -p.size * 0.45, streak, p.size * 0.9);
        }
        ctx.restore();
      }

      // 8. Custom Architectural Hammer Cursor (only when mouse is inside hero & not on CTA)
      const hammer = hammerRef.current;
      const shouldShowHammer =
        !isReduced &&
        pointer.active &&
        !pointer.overCta &&
        pointer.pointerType !== 'touch' &&
        hammer.initialized;

      const targetHammerOpacity = shouldShowHammer ? 0.92 : 0;
      hammer.opacity += (targetHammerOpacity - hammer.opacity) * (1 - Math.exp(-14 * dt));

      if (hammer.opacity > 0.01) {
        const targetX = pointer.x + 18;
        const targetY = pointer.y - 36;
        const followRate = 1 - Math.exp(-16 * dt);
        hammer.x += (targetX - hammer.x) * followRate;
        hammer.y += (targetY - hammer.y) * followRate;

        let angleDeg = -22 + Math.sin(now * 0.0028) * 5;
        let impactFlash = 0;

        if (hammer.swing > 0) {
          hammer.swing += dt * 4.6;
          if (hammer.swing >= 1) {
            hammer.swing = 0;
          } else {
            // Crisp strike-down & spring-back arc
            const s = hammer.swing;
            const strikeCurve = s < 0.35 ? easeOutCubic(s / 0.35) : 1 - easeOutCubic((s - 0.35) / 0.65);
            angleDeg = -22 + strikeCurve * 66;
            if (s > 0.25 && s < 0.48) {
              impactFlash = 1 - Math.abs(s - 0.35) / 0.13;
            }
          }
        }

        ctx.save();
        ctx.globalAlpha = hammer.opacity;
        ctx.translate(hammer.x, hammer.y);
        ctx.rotate((angleDeg * Math.PI) / 180);

        // Handle (dark navy #0F172A with orange grip collar)
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, 52);
        ctx.strokeStyle = COLORS.navy;
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Orange grip accent band
        ctx.beginPath();
        ctx.moveTo(0, 6);
        ctx.lineTo(0, 20);
        ctx.strokeStyle = COLORS.orange;
        ctx.lineWidth = 7.4;
        ctx.lineCap = 'round';
        ctx.stroke();

        // Steel hammer head
        ctx.beginPath();
        ctx.moveTo(-11, 49);
        ctx.lineTo(11, 49);
        ctx.lineTo(13, 62);
        ctx.lineTo(-13, 62);
        ctx.closePath();
        ctx.fillStyle = '#5F5852';
        ctx.fill();
        ctx.strokeStyle = COLORS.navy;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Metallic bevel highlight
        ctx.beginPath();
        ctx.moveTo(-8, 52.5);
        ctx.lineTo(8, 52.5);
        ctx.strokeStyle = 'rgba(255, 253, 247, 0.55)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        if (impactFlash > 0.02) {
          ctx.fillStyle = `rgba(234, 88, 12, ${(impactFlash * 0.55).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(0, 63, 10 + impactFlash * 5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      ctx.restore();
      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);

    return () => {
      cancelled = true;
      heroObserver?.disconnect();
      window.removeEventListener('resize', syncCanvasSize);
      section.removeEventListener('pointermove', handlePointerMove);
      section.removeEventListener('pointerdown', handlePointerDown);
      section.removeEventListener('pointerleave', handlePointerLeave);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
      if (animRef.current !== null) {
        cancelAnimationFrame(animRef.current);
        animRef.current = null;
      }
    };
  }, [
    blueprints,
    measureGeometry,
    pushParticles,
    resetEntranceAnimation,
    spawnFoundationDust,
    spawnLockSparks,
  ]);

  return (
    <div id="home">
      {/* Draggable ID Card - Floats above hero */}
      <Suspense fallback={null}>
        <Lanyard3D
        name="Tubagus Farry Nur Ramadhana"
        role="K3 • Media Production • Operations"
        skills={['K3', 'Media', 'Ops']}
        idCode="TFN-2026"
      />
      </Suspense>
      
      <section
        id="hero"
        ref={sectionRef}
        aria-label="Contractor hero entrance"
        className="arch-hero-bg relative flex h-[100svh] min-h-[580px] w-full items-center justify-center overflow-hidden"
      >
        {/* Interactive architectural blueprint, particle & hammer canvas */}
        <canvas
          ref={canvasRef}
          data-testid="hero-canvas"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 block h-full w-full"
        />

        {/* Hero Typography & CTA */}
        <div className="hero-copy-mobile-offset relative z-10 flex w-full max-w-5xl flex-col items-center justify-center px-4 pt-16 pb-8 sm:px-6">
          <h1
            aria-label="Welcome to my portfolio"
            className="font-display-wide flex flex-col items-center uppercase text-center leading-[1.06] select-none"
          >
            {LINES.map((line, lineIndex) => {
              const tokens = lineTokens[lineIndex];
              return (
                <span
                  key={line.id}
                  ref={(el) => {
                    lineRefs.current[lineIndex] = el;
                  }}
                  aria-hidden="true"
                  className={`relative inline-flex items-baseline justify-center whitespace-nowrap font-bold ${line.sizeClass} ${line.colorClass}`}
                >
                  {tokens.map((token, tokenIdx) => {
                    if (token.letterIndex === null) {
                      return (
                        <span
                          key={`${line.id}-sp-${tokenIdx}`}
                          className="inline-block w-[0.26em]"
                        >
                          &nbsp;
                        </span>
                      );
                    }

                    const lIdx = token.letterIndex;
                    return (
                      <span
                        key={`${line.id}-${lIdx}`}
                        data-arch-letter="true"
                        ref={(el) => {
                          stageRefs.current[lIdx] = el;
                        }}
                        onClick={(e) => handleLetterClick(lIdx, e)}
                        className="arch-letter-stage cursor-pointer"
                      >
                        {/* Per-letter dashed blueprint highlight box on hover / renovation click */}
                        <span
                          ref={(el) => {
                            boxRefs.current[lIdx] = el;
                          }}
                          className={`arch-letter-box pointer-events-none absolute -inset-x-[0.06em] inset-y-[0.04em] rounded-[2px] border border-dashed opacity-0 ${
                            line.isFoundation
                              ? 'border-[var(--color-navy-primary)]/55'
                              : 'border-[var(--color-orange-primary)]/70'
                          }`}
                        >
                          <span className="absolute -top-[2px] -left-[2px] h-[5px] w-[5px] border-t-[1.5px] border-l-[1.5px] border-[var(--color-orange-primary)]" />
                          <span className="absolute -top-[2px] -right-[2px] h-[5px] w-[5px] border-t-[1.5px] border-r-[1.5px] border-[var(--color-orange-primary)]" />
                          <span className="absolute -bottom-[2px] -left-[2px] h-[5px] w-[5px] border-b-[1.5px] border-l-[1.5px] border-[var(--color-orange-primary)]" />
                          <span className="absolute -right-[2px] -bottom-[2px] h-[5px] w-[5px] border-r-[1.5px] border-b-[1.5px] border-[var(--color-orange-primary)]" />
                        </span>

                        {/* Wireframe outline overlay for Stage 1 blueprint ghost & Stage 3 renovation flash */}
                        <span
                          ref={(el) => {
                            wireframeRefs.current[lIdx] = el;
                          }}
                          className={`arch-letter-wireframe ${line.wireframeClass} opacity-0`}
                        >
                          {token.char}
                        </span>

                        {/* Primary solid architectural letter glyph */}
                        <span
                          ref={(el) => {
                            glyphRefs.current[lIdx] = el;
                          }}
                          className="arch-letter-glyph"
                        >
                          {token.char}
                        </span>
                      </span>
                    );
                  })}
                </span>
              );
            })}
          </h1>

          {/* View Projects CTA positioned naturally below PORTFOLIO */}
          <div
            ref={ctaWrapRef}
            className="arch-cta-reveal mt-8 flex flex-wrap items-center justify-center gap-4 sm:mt-10"
          >
            <button
              type="button"
              onClick={onEnterPortfolio}
              onPointerEnter={() => {
                pointerRef.current.overCta = true;
              }}
              onPointerLeave={() => {
                pointerRef.current.overCta = false;
              }}
              className="group inline-flex items-center gap-2 rounded-lg border border-[var(--color-orange-primary)] bg-[var(--color-orange-primary)] px-6 py-3 text-sm font-semibold tracking-wide text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--color-orange-secondary)] hover:bg-[var(--color-orange-secondary)] hover:shadow-[var(--shadow-warm)] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-orange-primary)]"
            >
              <span>View Projects</span>
              <ChevronDown
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
