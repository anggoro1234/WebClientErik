/**
 * Pure Vanilla TypeScript/JavaScript HTML5 Canvas 2D/3D Particle Hero Engine.
 *
 * Orchestrates:
 * 1. Cached deep void (#060913) + cyan/magenta radial atmospheric lighting +
 *    parallax futuristic coordinate grid that zooms smoothly with the 3D camera.
 * 2. Unified, cinematic slow-motion cosmic stream / vortex entrance:
 *    - Cohesive Vortex Flow: all glowing cyan, white, and purple/pink particles
 *      drift together along one grand helical 3D cosmic ribbon in slow-motion
 *      accompanied by a smooth, deep camera zoom-in.
 *    - Graceful Convergence: the inner stream flows cohesively into "WELCOME TO MY",
 *      followed smoothly by the outer gradient stream flowing into "PORTFOLIO".
 *    - Stabilization: triggers a subtle luminous energy pulse ring and a smooth
 *      camera zoom-out back to 1.00x as the interactive 3D typography solidifies.
 * 3. Interactive 3D drag-to-rotate (mouse + touch) with inertia & spring-back,
 *    click/tap energy shockwave pulse + particle dispersion, and magnetic hover.
 */

import {
  EntrancePhase,
  PHYSICS_CONSTANTS,
  RotationState,
  TIMELINE,
  applyDragDelta,
  clamp,
  computeHoverForce,
  computePulseForce,
  getEntranceState,
  project3D,
  stepRotationPhysics,
} from './physics';
import {
  MeasuredLineSpec,
  SampledParticleTarget,
  sampleHeroTextParticles,
} from './textSampler';

/** Color bucket for batched ribbon trail rendering: 0 = Cyan, 1 = White, 2 = Purple/Pink */
type RibbonBucket = 0 | 1 | 2;

interface TextParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  /** Unified cosmic vortex helix parameters (all particles share one cohesive flow) */
  vortexBaseAngle: number;
  vortexRadius: number;
  vortexRibbonOffsetY: number;
  vortexZDepth: number;
  /** Slight organic phase offset along the shared ribbon */
  ribbonWavePhase: number;
  bucket: RibbonBucket;
  /** Exact sampled glyph target coordinates */
  tx: number;
  ty: number;
  tz: number;
  group: 1 | 2;
  fillStyle: string;
  size: number;
  stagger: number;
  energy: number;
  /** Cached previous frame screen coordinates for silky zero-allocation ribbon trails */
  prevProjX: number;
  prevProjY: number;
  hasPrevProj: boolean;
}

interface AmbientStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  depth: number;
  fillStyle: string;
  twinklePhase: number;
  twinkleSpeed: number;
}

interface ShockwaveRing {
  x: number;
  y: number;
  ageSec: number;
  speed: number;
  subtle: boolean;
}

export interface EngineFrameSnapshot {
  phase: EntrancePhase;
  solidOpacity: number;
  hudOpacity: number;
  cameraScale: number;
  rotX: number;
  rotY: number;
  isDragging: boolean;
  pulseCount: number;
  dispersionDip: number;
}

export interface HeroParticleEngineOptions {
  skipIntro?: boolean;
  measureLines?: () => MeasuredLineSpec[] | undefined;
  onFrame?: (snapshot: EngineFrameSnapshot) => void;
  onStateChange?: (state: {
    phase: EntrancePhase;
    isDragging: boolean;
    pulseCount: number;
  }) => void;
}

const BACKDROP_PAD = 64;
const RIBBON_TRAIL_COLORS: readonly [string, string, string] = [
  'rgba(34, 211, 238, 0.58)',   // Electric Cyan ribbon
  'rgba(241, 245, 249, 0.52)',  // Soft White ribbon
  'rgba(192, 132, 252, 0.56)',  // Neon Purple/Magenta ribbon
];

export class HeroParticleEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private backdropCanvas: HTMLCanvasElement;
  private options: HeroParticleEngineOptions;

  private width = 1440;
  private height = 900;
  private dpr = 1;

  private textParticles: TextParticle[] = [];
  private ambientStars: AmbientStar[] = [];
  private shockwaves: ShockwaveRing[] = [];

  private rafId: number | null = null;
  private introStartTime = 0;
  private lastTimestamp = 0;
  private elapsedMs = 0;
  private timeSec = 0;
  private reducedMotion = false;
  private disposed = false;

  // One-shot trigger for the subtle stabilization energy pulse
  private lockinPulseFired = false;

  // Interactive 3D drag-rotation physics state
  private rotation: RotationState = { rotX: 0, rotY: 0, velX: 0, velY: 0 };
  private isDragging = false;
  private activePointerId: number | null = null;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private lastPointerTime = 0;
  private pointerTravel = 0;

  // Smoothed cursor coordinates for ambient parallax & magnetic hover shimmer
  private cursorX = -9999;
  private cursorY = -9999;
  private smoothCursorNormX = 0;
  private smoothCursorNormY = 0;
  private cursorInside = false;

  private lastPhase: EntrancePhase = 'vortex';
  private lastNotifiedDragging = false;
  private pulseCount = 0;
  private dispersionFlash = 0;

  private resizeObserver: ResizeObserver | null = null;

  constructor(canvas: HTMLCanvasElement, options: HeroParticleEngineOptions = {}) {
    this.canvas = canvas;
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) {
      throw new Error('HTML5 Canvas 2D context is unavailable.');
    }
    this.ctx = context;
    this.backdropCanvas = document.createElement('canvas');
    this.options = options;
    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const now = performance.now();
    this.lastTimestamp = now;
    if (options.skipIntro || this.reducedMotion) {
      this.introStartTime = now - (TIMELINE.LOCKIN_END_MS + 200);
      this.elapsedMs = TIMELINE.LOCKIN_END_MS + 200;
      this.lockinPulseFired = true;
      this.lastPhase = 'interactive';
    } else {
      this.introStartTime = now;
      this.elapsedMs = 0;
    }

    this.resize(true);
    this.initAmbientStars();
    this.rebuildTextParticles(!options.skipIntro && !this.reducedMotion);
    this.bindEvents();
    this.startLoop();
  }

  /** Replays the full cinematic slow-motion cosmic vortex entrance. */
  public replay(): void {
    this.introStartTime = performance.now();
    this.elapsedMs = 0;
    this.lockinPulseFired = false;
    this.rotation = { rotX: 0, rotY: 0, velX: 0, velY: 0 };
    this.shockwaves = [];
    this.dispersionFlash = 0;
    this.rebuildTextParticles(true);
    this.notifyStateChange('vortex', this.isDragging, this.pulseCount, true);
  }

  /** Jumps immediately to the settled interactive state. */
  public jumpToInteractive(): void {
    this.introStartTime = performance.now() - (TIMELINE.LOCKIN_END_MS + 200);
    this.elapsedMs = TIMELINE.LOCKIN_END_MS + 200;
    this.lockinPulseFired = true;
    for (const p of this.textParticles) {
      p.x = p.tx;
      p.y = p.ty;
      p.z = p.tz;
      p.vx = 0;
      p.vy = 0;
      p.vz = 0;
      p.energy = 0;
      p.hasPrevProj = false;
    }
    this.notifyStateChange('interactive', this.isDragging, this.pulseCount, true);
  }

  /** Triggers an interactive click/tap energy shockwave pulse and particle dispersion. */
  public triggerPulse(clientX?: number, clientY?: number): void {
    const rect = this.canvas.getBoundingClientRect();
    const localX =
      typeof clientX === 'number' ? clientX - rect.left : this.width / 2;
    const localY =
      typeof clientY === 'number' ? clientY - rect.top : this.height / 2;

    this.spawnShockwave(localX, localY, 780, false);
    this.dispersionFlash = 1;
    this.pulseCount += 1;
    this.notifyStateChange(this.lastPhase, this.isDragging, this.pulseCount, true);
  }

  /** Applies keyboard-driven 3D tilt impulse for accessibility. */
  public nudgeRotation(dRotX: number, dRotY: number): void {
    this.rotation = {
      rotX: clamp(
        this.rotation.rotX + dRotX,
        -PHYSICS_CONSTANTS.MAX_ROT_X_DEG,
        PHYSICS_CONSTANTS.MAX_ROT_X_DEG,
      ),
      rotY: clamp(
        this.rotation.rotY + dRotY,
        -PHYSICS_CONSTANTS.MAX_ROT_Y_DEG,
        PHYSICS_CONSTANTS.MAX_ROT_Y_DEG,
      ),
      velX: this.rotation.velX + dRotX * 2.5,
      velY: this.rotation.velY + dRotY * 2.5,
    };
  }

  /** Re-samples typography particle targets cleanly (e.g. after fonts load or resize). */
  public refreshTypographyTargets(preservePositions = true): void {
    this.rebuildTextParticles(!preservePositions);
  }

  /** Cleanly stops the animation loop and detaches all listeners. */
  public dispose(): void {
    this.disposed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    this.unbindEvents();
  }

  private spawnShockwave(
    x: number,
    y: number,
    speed: number,
    subtle: boolean,
  ): void {
    this.shockwaves.push({
      x,
      y,
      ageSec: 0,
      speed,
      subtle,
    });
    if (this.shockwaves.length > 4) {
      this.shockwaves.shift();
    }
  }

  private resize(immediate = false): void {
    const parent = this.canvas.parentElement;
    const rect = parent
      ? parent.getBoundingClientRect()
      : { width: window.innerWidth, height: window.innerHeight };

    const nextW = Math.max(320, Math.round(rect.width));
    const nextH = Math.max(420, Math.round(rect.height));

    if (!immediate && nextW === this.width && nextH === this.height) {
      return;
    }

    this.width = nextW;
    this.height = nextH;
    this.dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    this.buildBackdropCache();

    if (!immediate) {
      this.initAmbientStars();
      const inIntro = this.elapsedMs < TIMELINE.LOCKIN_END_MS;
      this.rebuildTextParticles(inIntro);
    }
  }

  /**
   * Pre-renders the deep void, cyan/magenta radial atmospheric lighting, and
   * futuristic coordinate grid into an offscreen bitmap so each 60fps frame
   * blits and scales smoothly with camera zoom & parallax.
   */
  private buildBackdropCache(): void {
    const bw = this.width + BACKDROP_PAD * 2;
    const bh = this.height + BACKDROP_PAD * 2;
    this.backdropCanvas.width = bw;
    this.backdropCanvas.height = bh;
    const bctx = this.backdropCanvas.getContext('2d');
    if (!bctx) return;

    bctx.fillStyle = '#060913';
    bctx.fillRect(0, 0, bw, bh);

    const cyanGrad = bctx.createRadialGradient(
      bw * 0.22,
      bh * 0.36,
      12,
      bw * 0.22,
      bh * 0.36,
      Math.max(bw, bh) * 0.56,
    );
    cyanGrad.addColorStop(0, 'rgba(34, 211, 238, 0.15)');
    cyanGrad.addColorStop(0.45, 'rgba(14, 116, 144, 0.065)');
    cyanGrad.addColorStop(1, 'rgba(6, 9, 19, 0)');
    bctx.fillStyle = cyanGrad;
    bctx.fillRect(0, 0, bw, bh);

    const magentaGrad = bctx.createRadialGradient(
      bw * 0.8,
      bh * 0.62,
      12,
      bw * 0.8,
      bh * 0.62,
      Math.max(bw, bh) * 0.58,
    );
    magentaGrad.addColorStop(0, 'rgba(168, 85, 247, 0.16)');
    magentaGrad.addColorStop(0.42, 'rgba(236, 72, 153, 0.08)');
    magentaGrad.addColorStop(1, 'rgba(6, 9, 19, 0)');
    bctx.fillStyle = magentaGrad;
    bctx.fillRect(0, 0, bw, bh);

    const cell = this.width < 640 ? 44 : 56;
    bctx.beginPath();
    bctx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
    bctx.lineWidth = 1;

    for (let x = 0; x <= bw; x += cell) {
      const ax = Math.round(x) + 0.5;
      bctx.moveTo(ax, 0);
      bctx.lineTo(ax, bh);
    }
    for (let y = 0; y <= bh; y += cell) {
      const ay = Math.round(y) + 0.5;
      bctx.moveTo(0, ay);
      bctx.lineTo(bw, ay);
    }
    bctx.stroke();

    bctx.beginPath();
    bctx.strokeStyle = 'rgba(34, 211, 238, 0.14)';
    const major = cell * 4;
    for (let x = 0; x <= bw; x += major) {
      for (let y = 0; y <= bh; y += major) {
        const ax = Math.round(x) + 0.5;
        const ay = Math.round(y) + 0.5;
        bctx.moveTo(ax - 3.5, ay);
        bctx.lineTo(ax + 3.5, ay);
        bctx.moveTo(ax, ay - 3.5);
        bctx.lineTo(ax, ay + 3.5);
      }
    }
    bctx.stroke();
  }

  private initAmbientStars(): void {
    const starCount = this.width < 640 ? 34 : 58;
    const palette: string[] = [
      'rgb(34,211,238)',
      'rgb(56,189,248)',
      'rgb(168,85,247)',
      'rgb(236,72,153)',
      'rgb(226,232,240)',
    ];

    this.ambientStars = [];
    for (let i = 0; i < starCount; i++) {
      const depth = 0.35 + Math.random() * 0.95;
      this.ambientStars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 14 * depth,
        vy: (Math.random() - 0.5) * 11 * depth,
        radius: 1.0 + Math.random() * 1.6,
        depth,
        fillStyle: palette[i % palette.length],
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 1.1 + Math.random() * 1.8,
      });
    }
  }

  /**
   * Computes a single unified 3D cosmic stream / helical vortex position for
   * a given particle at timeSec (shared direction, smooth logarithmic ribbon).
   */
  private evaluateCosmicVortexPosition(
    p: TextParticle,
    elapsedSec: number,
  ): { x: number; y: number; z: number } {
    // Dramatic slow-motion unified counter-clockwise orbital drift (~0.62 rad/s)
    const swirlTheta = p.vortexBaseAngle + elapsedSec * 0.62;
    // Gentle inward breathing contraction as the stream glides toward formation
    const radialContract = Math.max(0.52, 1 - elapsedSec * 0.085);
    const radius = p.vortexRadius * radialContract;

    // Cohesive tilted 3D elliptical galaxy ribbon (tilted gently in pitch & roll)
    const cosA = Math.cos(swirlTheta);
    const sinA = Math.sin(swirlTheta);
    const wave = Math.sin(swirlTheta * 2 + p.ribbonWavePhase) * 28;

    const rx = cosA * radius * 1.28;
    const ry = sinA * radius * 0.54 + p.vortexRibbonOffsetY + wave;
    // Smooth helical Z ribbon spiraling gently forward toward the camera
    const rz = sinA * radius * 0.72 + p.vortexZDepth + elapsedSec * 46;

    return { x: rx, y: ry, z: rz };
  }

  /**
   * Samples exact glyph targets and arranges every particle seamlessly along
   * ONE unified cosmic stream/vortex ribbon (Group 1 forms the luminous inner
   * core ribbon, Group 2 forms the flowing outer cyan-to-magenta spiral arm).
   */
  private rebuildTextParticles(startInVortex: boolean): void {
    const measuredLines = this.options.measureLines?.();
    const { targets } = sampleHeroTextParticles(
      this.width,
      this.height,
      measuredLines,
    );

    const maxRadius = Math.min(this.width * 0.46, 560);
    const total = Math.max(1, targets.length);

    this.textParticles = targets.map((t: SampledParticleTarget, idx: number) => {
      // Smooth continuous ordering along the single cosmic stream based on
      // spatial target angle + horizontal progression so adjacent letters flow together!
      const normIdx = idx / total;
      const ribbonProgress = t.stagger * 0.72 + normIdx * 0.28;

      // Single continuous 2.6-turn golden spiral arm shared by all particles
      const baseAngle =
        ribbonProgress * Math.PI * 5.2 + (t.group === 2 ? Math.PI * 0.35 : 0);

      // Tight ribbon band thickness so the stream reads clearly as ONE cohesive cosmic vortex
      const bandThickness = (((idx * 29) % 100) / 100 - 0.5) * 64;
      const baseRadius =
        (t.group === 1 ? 0.26 + ribbonProgress * 0.46 : 0.44 + ribbonProgress * 0.54) *
          maxRadius +
        bandThickness;

      const ribbonOffsetY =
        (((idx * 43) % 100) / 100 - 0.5) * 42 + (t.group === 1 ? -18 : 24);
      const vortexZDepth = -340 + ribbonProgress * 460 + bandThickness * 1.2;

      let bucket: RibbonBucket;
      if (t.group === 2) {
        bucket = t.r > 130 ? 2 : 0;
      } else {
        bucket = idx % 3 === 0 ? 0 : 1;
      }

      const settled = !startInVortex && this.elapsedMs >= TIMELINE.LOCKIN_END_MS;
      const particle: TextParticle = {
        x: t.tx,
        y: t.ty,
        z: t.tz,
        vx: 0,
        vy: 0,
        vz: 0,
        vortexBaseAngle: baseAngle,
        vortexRadius: Math.max(55, baseRadius),
        vortexRibbonOffsetY: ribbonOffsetY,
        vortexZDepth,
        ribbonWavePhase: ribbonProgress * Math.PI * 3,
        bucket,
        tx: t.tx,
        ty: t.ty,
        tz: t.tz,
        group: t.group,
        fillStyle: t.fillStyle,
        size: t.size,
        stagger: t.stagger,
        energy: settled ? 0 : 0.9,
        prevProjX: 0,
        prevProjY: 0,
        hasPrevProj: false,
      };

      if (!settled) {
        const startPos = this.evaluateCosmicVortexPosition(particle, 0);
        particle.x = startPos.x;
        particle.y = startPos.y;
        particle.z = startPos.z;
      }

      return particle;
    });
  }

  // --- Pointer & Resize Event Wiring ---

  private onPointerDown = (e: PointerEvent): void => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const targetEl = e.target as HTMLElement | null;
    if (targetEl && targetEl.closest('button, a, input, nav, header')) {
      return;
    }

    const timeline = getEntranceState(this.elapsedMs, this.reducedMotion);
    this.activePointerId = e.pointerId;
    this.lastPointerX = e.clientX;
    this.lastPointerY = e.clientY;
    this.lastPointerTime = performance.now();
    this.pointerTravel = 0;

    if (timeline.isInteractive) {
      this.isDragging = true;
      this.notifyStateChange(this.lastPhase, true, this.pulseCount);
    }

    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events without active pointer capture
    }
  };

  private onPointerMove = (e: PointerEvent): void => {
    const rect = this.canvas.getBoundingClientRect();
    this.cursorX = e.clientX - rect.left;
    this.cursorY = e.clientY - rect.top;
    this.cursorInside = true;

    if (this.activePointerId !== null && e.pointerId === this.activePointerId) {
      const now = performance.now();
      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      const dtSec = Math.max(0.004, (now - this.lastPointerTime) / 1000);

      this.pointerTravel += Math.hypot(dx, dy);
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
      this.lastPointerTime = now;

      if (this.isDragging) {
        this.rotation = applyDragDelta(
          this.rotation,
          dx,
          dy,
          this.width,
          this.height,
          dtSec,
        );
      }
    }
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (this.activePointerId !== e.pointerId) return;

    const wasTap = this.pointerTravel < 8;
    this.activePointerId = null;

    if (this.isDragging) {
      this.isDragging = false;
      this.notifyStateChange(this.lastPhase, false, this.pulseCount);
    }

    try {
      this.canvas.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore when capture was not held
    }

    if (wasTap) {
      this.triggerPulse(e.clientX, e.clientY);
    }
  };

  private onPointerLeave = (): void => {
    this.cursorInside = false;
  };

  private onWindowResize = (): void => {
    if (!this.disposed) {
      this.resize(false);
    }
  };

  private bindEvents(): void {
    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove, { passive: true });
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
    this.canvas.addEventListener('pointerleave', this.onPointerLeave);
    window.addEventListener('resize', this.onWindowResize);

    if (typeof ResizeObserver !== 'undefined' && this.canvas.parentElement) {
      this.resizeObserver = new ResizeObserver(() => {
        if (!this.disposed) {
          this.resize(false);
        }
      });
      this.resizeObserver.observe(this.canvas.parentElement);
    }
  }

  private unbindEvents(): void {
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
    this.canvas.removeEventListener('pointerleave', this.onPointerLeave);
    window.removeEventListener('resize', this.onWindowResize);
  }

  private notifyStateChange(
    phase: EntrancePhase,
    isDragging: boolean,
    pulseCount: number,
    force = false,
  ): void {
    if (
      force ||
      phase !== this.lastPhase ||
      isDragging !== this.lastNotifiedDragging
    ) {
      this.lastPhase = phase;
      this.lastNotifiedDragging = isDragging;
      this.options.onStateChange?.({ phase, isDragging, pulseCount });
    }
  }

  // --- Main 60fps requestAnimationFrame Loop ---

  private startLoop(): void {
    const tick = (now: number) => {
      if (this.disposed) return;

      this.elapsedMs = Math.max(0, now - this.introStartTime);

      const dtMs = Math.min(40, Math.max(1, now - this.lastTimestamp));
      const dtSec = dtMs / 1000;
      this.lastTimestamp = now;
      this.timeSec += dtSec;

      this.update(dtSec);
      this.render();

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private update(dtSec: number): void {
    const timeline = getEntranceState(this.elapsedMs, this.reducedMotion);
    this.notifyStateChange(timeline.phase, this.isDragging, this.pulseCount);

    // Trigger one refined, subtle energy pulse as the unified stream locks into place
    if (
      !this.reducedMotion &&
      !this.lockinPulseFired &&
      this.elapsedMs >= TIMELINE.PULSE_TRIGGER_MS
    ) {
      this.lockinPulseFired = true;
      this.spawnShockwave(this.width / 2, this.height / 2, 680, true);
    }

    const targetNormX = this.cursorInside
      ? (this.cursorX / this.width - 0.5) * 2
      : 0;
    const targetNormY = this.cursorInside
      ? (this.cursorY / this.height - 0.5) * 2
      : 0;
    const lerpCursor = 1 - Math.exp(-5.5 * dtSec);
    this.smoothCursorNormX += (targetNormX - this.smoothCursorNormX) * lerpCursor;
    this.smoothCursorNormY += (targetNormY - this.smoothCursorNormY) * lerpCursor;

    // Advance 3D drag-rotation spring-inertia physics
    this.rotation = stepRotationPhysics(this.rotation, dtSec, this.isDragging);

    if (this.dispersionFlash > 0) {
      this.dispersionFlash = Math.max(0, this.dispersionFlash - dtSec * 1.5);
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      this.shockwaves[i].ageSec += dtSec;
      if (this.shockwaves[i].ageSec > 1.25) {
        this.shockwaves.splice(i, 1);
      }
    }

    for (const star of this.ambientStars) {
      star.x += star.vx * dtSec;
      star.y += star.vy * dtSec;
      if (star.x < -16) star.x = this.width + 16;
      if (star.x > this.width + 16) star.x = -16;
      if (star.y < -16) star.y = this.height + 16;
      if (star.y > this.height + 16) star.y = -16;
    }

    const cx = this.width / 2;
    const cy = this.height / 2;
    const focal = PHYSICS_CONSTANTS.FOCAL_LENGTH;
    const springK = 148;
    const damping = Math.exp(-10.5 * dtSec);
    const needsForceCheck = this.cursorInside || this.shockwaves.length > 0;
    const introElapsedSec = this.elapsedMs / 1000;

    for (const p of this.textParticles) {
      const groupProgress =
        p.group === 1 ? timeline.stage1Progress : timeline.stage2Progress;

      if (!timeline.isInteractive && groupProgress < 0.998) {
        // Unified slow-motion cosmic vortex position continuously evolving in time
        const vortexPos = this.evaluateCosmicVortexPosition(p, introElapsedSec);

        // Cohesive left-to-right sweeping wave off the shared cosmic stream into the glyphs
        const staggerWindow = 0.28;
        const localT = clamp(
          (groupProgress - p.stagger * staggerWindow) / (1 - staggerWindow),
          0,
          1,
        );

        if (localT <= 0.001) {
          p.x = vortexPos.x;
          p.y = vortexPos.y;
          p.z = vortexPos.z;
          p.energy = 0.92;
        } else {
          // Graceful quintic blend from the live slow-motion vortex ribbon straight into glyph lock
          const blend = 1 - Math.pow(1 - localT, 3);
          p.x = vortexPos.x + (p.tx - vortexPos.x) * blend;
          p.y = vortexPos.y + (p.ty - vortexPos.y) * blend;
          p.z = vortexPos.z + (p.tz - vortexPos.z) * blend;
          p.vx = 0;
          p.vy = 0;
          p.vz = 0;
          p.energy = 0.92 - blend * 0.45;
        }
      } else {
        // Interactive physics mode: spring-anchored to exact 3D glyph coordinates
        p.hasPrevProj = false;
        const dxTarget = p.tx - p.x;
        const dyTarget = p.ty - p.y;
        const dzTarget = p.tz - p.z;

        const displaced =
          Math.abs(dxTarget) > 0.08 ||
          Math.abs(dyTarget) > 0.08 ||
          Math.abs(dzTarget) > 0.08 ||
          Math.abs(p.vx) > 0.08 ||
          Math.abs(p.vy) > 0.08;

        let localEnergy = displaced
          ? Math.min(1, Math.hypot(dxTarget, dyTarget, dzTarget) / 26)
          : 0;

        if (needsForceCheck) {
          const proj = project3D(
            p.x,
            p.y,
            p.z,
            this.rotation.rotX,
            this.rotation.rotY,
            focal,
            cx,
            cy,
            timeline.cameraScale,
          );

          if (this.cursorInside && !this.isDragging) {
            const hover = computeHoverForce(
              proj.x,
              proj.y,
              this.cursorX,
              this.cursorY,
              115,
            );
            if (hover.intensity > 0) {
              p.vx += hover.fx * 18 * dtSec;
              p.vy += hover.fy * 18 * dtSec;
              p.vz += hover.fz * 18 * dtSec;
              localEnergy = Math.max(localEnergy, hover.intensity * 1.2);
            }
          }

          for (const wave of this.shockwaves) {
            if (wave.subtle) continue;
            const pulse = computePulseForce(
              proj.x,
              proj.y,
              wave.x,
              wave.y,
              wave.ageSec,
            );
            if (pulse.intensity > 0) {
              p.vx += pulse.fx * 54 * dtSec;
              p.vy += pulse.fy * 54 * dtSec;
              p.vz += pulse.fz * 54 * dtSec;
              localEnergy = Math.max(localEnergy, pulse.intensity * 1.45);
            }
          }
        }

        if (displaced || localEnergy > 0.01) {
          p.vx = (p.vx + dxTarget * springK * dtSec) * damping;
          p.vy = (p.vy + dyTarget * springK * dtSec) * damping;
          p.vz = (p.vz + dzTarget * springK * dtSec) * damping;

          p.x += p.vx * dtSec;
          p.y += p.vy * dtSec;
          p.z += p.vz * dtSec;
        } else {
          p.x = p.tx;
          p.y = p.ty;
          p.z = p.tz;
          p.vx = 0;
          p.vy = 0;
          p.vz = 0;
        }

        p.energy += (localEnergy - p.energy) * Math.min(1, dtSec * 12);
      }
    }

    this.options.onFrame?.({
      phase: timeline.phase,
      solidOpacity: timeline.solidOpacity,
      hudOpacity: timeline.hudOpacity,
      cameraScale: timeline.cameraScale,
      rotX: this.rotation.rotX,
      rotY: this.rotation.rotY,
      isDragging: this.isDragging,
      pulseCount: this.pulseCount,
      dispersionDip: this.dispersionFlash * 0.45,
    });
  }

  private render(): void {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const cx = w / 2;
    const cy = h / 2;
    const timeline = getEntranceState(this.elapsedMs, this.reducedMotion);

    // 1. Blit cached void + radial cyan/magenta lighting + grid with silky camera zoom
    const parallaxX = clamp(
      this.smoothCursorNormX * 22 + this.rotation.rotY * 0.55,
      -BACKDROP_PAD + 16,
      BACKDROP_PAD - 16,
    );
    const parallaxY = clamp(
      this.smoothCursorNormY * 16 - this.rotation.rotX * 0.55,
      -BACKDROP_PAD + 16,
      BACKDROP_PAD - 16,
    );

    const bw = this.backdropCanvas.width;
    const bh = this.backdropCanvas.height;
    const backdropZoom = 1 + (timeline.cameraScale - 1) * 0.55;
    const drawW = bw * backdropZoom;
    const drawH = bh * backdropZoom;
    const drawX = cx + parallaxX - drawW / 2;
    const drawY = cy + parallaxY - drawH / 2;

    ctx.fillStyle = '#060913';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(this.backdropCanvas, drawX, drawY, drawW, drawH);

    // 2. Floating sci-fi starfield / constellation background
    this.renderAmbientConstellation(ctx, parallaxX, parallaxY);

    // 3. Expanding energy pulse rings (subtle stabilization ring + interactive clicks)
    this.renderShockwaves(ctx);

    // 4. Unified cosmic vortex particles & silky batched stream trails
    this.renderTextParticles(ctx, cx, cy, timeline);

    // 5. Subtle radial ambient luminosity bloom during stabilization pulse
    if (timeline.pulseGlow > 0.02) {
      ctx.save();
      const bloom = ctx.createRadialGradient(
        cx,
        cy,
        24,
        cx,
        cy,
        Math.min(w, h) * 0.58,
      );
      bloom.addColorStop(0, `rgba(34, 211, 238, ${(timeline.pulseGlow * 0.14).toFixed(3)})`);
      bloom.addColorStop(0.5, `rgba(168, 85, 247, ${(timeline.pulseGlow * 0.08).toFixed(3)})`);
      bloom.addColorStop(1, 'rgba(6, 9, 19, 0)');
      ctx.fillStyle = bloom;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  }

  private renderAmbientConstellation(
    ctx: CanvasRenderingContext2D,
    parallaxX: number,
    parallaxY: number,
  ): void {
    const stars = this.ambientStars;
    const count = stars.length;
    const coords = new Float32Array(count * 2);

    for (let i = 0; i < count; i++) {
      const s = stars[i];
      const px = s.x + parallaxX * s.depth * 0.55;
      const py = s.y + parallaxY * s.depth * 0.55;
      coords[i * 2] = px;
      coords[i * 2 + 1] = py;

      const twinkle =
        0.5 + 0.5 * Math.sin(this.timeSec * s.twinkleSpeed + s.twinklePhase);
      ctx.globalAlpha = (0.3 + s.depth * 0.4) * twinkle;
      ctx.fillStyle = s.fillStyle;
      ctx.beginPath();
      ctx.arc(px, py, s.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    const maxDist = this.width < 640 ? 90 : 120;
    const maxDistSq = maxDist * maxDist;

    ctx.beginPath();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.11)';
    ctx.lineWidth = 0.8;
    ctx.globalAlpha = 1;

    for (let i = 0; i < count; i++) {
      const ax = coords[i * 2];
      const ay = coords[i * 2 + 1];
      for (let j = i + 1; j < count; j++) {
        const dx = ax - coords[j * 2];
        const dy = ay - coords[j * 2 + 1];
        if (dx * dx + dy * dy < maxDistSq) {
          ctx.moveTo(ax, ay);
          ctx.lineTo(coords[j * 2], coords[j * 2 + 1]);
        }
      }
      if (this.cursorInside) {
        const cdx = ax - this.cursorX;
        const cdy = ay - this.cursorY;
        if (cdx * cdx + cdy * cdy < 150 * 150) {
          ctx.moveTo(ax, ay);
          ctx.lineTo(this.cursorX, this.cursorY);
        }
      }
    }
    ctx.stroke();
  }

  private renderShockwaves(ctx: CanvasRenderingContext2D): void {
    if (this.shockwaves.length === 0) return;

    ctx.save();
    for (const wave of this.shockwaves) {
      const maxDuration = wave.subtle ? 1.2 : 1.05;
      const radius = wave.ageSec * wave.speed;
      const progress = clamp(wave.ageSec / maxDuration, 0, 1);
      const alpha =
        (1 - progress) * (1 - progress) * (wave.subtle ? 0.46 : 0.7);
      if (alpha <= 0.01) continue;

      ctx.globalAlpha = alpha * 0.45;
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = (wave.subtle ? 10 : 14) * (1 - progress * 0.5);
      ctx.beginPath();
      ctx.arc(wave.x, wave.y, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = wave.subtle ? 1.5 : 2;
      ctx.beginPath();
      ctx.arc(wave.x, wave.y, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private renderTextParticles(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    timeline: ReturnType<typeof getEntranceState>,
  ): void {
    const focal = PHYSICS_CONSTANTS.FOCAL_LENGTH;
    const rotX = this.rotation.rotX;
    const rotY = this.rotation.rotY;
    const camScale = timeline.cameraScale;

    const tiltActivity = clamp(
      (Math.abs(rotY) + Math.abs(rotX)) / 24,
      0,
      1,
    );

    const introVisibility = 1 - timeline.solidOpacity;
    const globalExcitation = Math.max(
      introVisibility,
      this.dispersionFlash,
      tiltActivity * 0.65,
    );

    if (
      globalExcitation < 0.02 &&
      !this.cursorInside &&
      this.shockwaves.length === 0
    ) {
      return;
    }

    const drawRibbonTrails = !timeline.isInteractive && timeline.solidOpacity < 0.78;

    ctx.save();

    // Silky 3-batch cosmic stream trail pass during slow-motion vortex & convergence
    if (drawRibbonTrails) {
      ctx.lineCap = 'round';
      ctx.lineWidth = this.width < 640 ? 1.4 : 1.9;

      for (let b = 0; b < 3; b++) {
        ctx.beginPath();
        ctx.strokeStyle = RIBBON_TRAIL_COLORS[b];
        ctx.globalAlpha = clamp(
          0.35 + timeline.vortexFlow * 0.45,
          0.18,
          0.78,
        );

        for (const p of this.textParticles) {
          if (p.bucket !== b) continue;
          const proj = project3D(
            p.x,
            p.y,
            p.z,
            rotX,
            rotY,
            focal,
            cx,
            cy,
            camScale,
          );
          if (proj.scale <= 0.08) {
            p.hasPrevProj = false;
            continue;
          }

          if (p.hasPrevProj) {
            const dx = proj.x - p.prevProjX;
            const dy = proj.y - p.prevProjY;
            const distSq = dx * dx + dy * dy;
            // Smooth silk tail tracing the cohesive slow-motion cosmic stream
            if (distSq > 2 && distSq < 180 * 180) {
              ctx.moveTo(proj.x - dx * 2.8, proj.y - dy * 2.8);
              ctx.lineTo(proj.x, proj.y);
            }
          }

          p.prevProjX = proj.x;
          p.prevProjY = proj.y;
          p.hasPrevProj = true;
        }
        ctx.stroke();
      }
    }

    // Crisp luminous particle core pass
    for (const p of this.textParticles) {
      const activity = Math.max(p.energy, globalExcitation);
      if (activity < 0.04) continue;

      const proj = project3D(
        p.x,
        p.y,
        p.z,
        rotX,
        rotY,
        focal,
        cx,
        cy,
        camScale,
      );
      if (proj.scale <= 0.08) continue;

      const alpha = clamp(activity * 0.94, 0.06, 0.96);
      const radius = Math.max(
        0.9,
        p.size * proj.scale * (0.86 + p.energy * 0.4),
      );

      ctx.fillStyle = p.fillStyle;
      ctx.globalAlpha = alpha;
      ctx.fillRect(proj.x - radius, proj.y - radius, radius * 2, radius * 2);
    }

    ctx.restore();
  }
}
