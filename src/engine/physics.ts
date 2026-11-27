/**
 * Pure 3D projection, cinematic slow-motion cosmic vortex entrance choreography
 * (unified stream + deep camera zoom-in -> graceful convergence -> subtle pulse
 * & smooth camera zoom-out), and interactive drag-rotation physics.
 *
 * Kept strictly framework-agnostic and deterministic so every mathematical
 * invariant can be verified directly with fast Node unit tests.
 */

export type EntrancePhase =
  | 'vortex'
  | 'stage1'
  | 'stage2'
  | 'lockin'
  | 'interactive';

export interface EntranceTimelineState {
  phase: EntrancePhase;
  /** 0..1 strength of the unified slow-motion cosmic vortex flow */
  vortexFlow: number;
  /** 0..1 graceful convergence progress for Stage 1 ("WELCOME" & "TO MY") */
  stage1Progress: number;
  /** 0..1 graceful convergence progress for Stage 2 ("PORTFOLIO") */
  stage2Progress: number;
  /** 0..1 opacity of the locked-in high-resolution typography layer */
  solidOpacity: number;
  /** 0..1 opacity of the subtle eyebrow & interactive HUD controls */
  hudOpacity: number;
  /** Smooth cinematic camera zoom (deep zoom-in during vortex, smooth zoom-out on settle) */
  cameraScale: number;
  /** Subtle ambient luminosity bloom as the text locks in */
  pulseGlow: number;
  /** True once user drag-to-rotate and click-pulse interactions are unlocked */
  isInteractive: boolean;
}

export interface ProjectedPoint {
  x: number;
  y: number;
  z: number;
  scale: number;
}

export interface RotationState {
  /** Pitch rotation in degrees (tilting top/bottom) */
  rotX: number;
  /** Yaw rotation in degrees (rotating left/right) */
  rotY: number;
  /** Pitch angular velocity in degrees per second */
  velX: number;
  /** Yaw angular velocity in degrees per second */
  velY: number;
}

export interface RGBColor {
  r: number;
  g: number;
  b: number;
}

export interface ForceVector3D {
  fx: number;
  fy: number;
  fz: number;
  intensity: number;
}

/** Choreographed slow-motion cinematic entrance timeline keyframes (milliseconds) */
export const TIMELINE = {
  VORTEX_LEAD_MS: 1650,
  STAGE1_START_MS: 1550,
  STAGE1_END_MS: 3450,
  STAGE2_START_MS: 2750,
  STAGE2_END_MS: 4450,
  PULSE_TRIGGER_MS: 4300,
  ZOOM_OUT_START_MS: 4150,
  LOCKIN_START_MS: 4200,
  LOCKIN_END_MS: 5400,
} as const;

export const PHYSICS_CONSTANTS = {
  FOCAL_LENGTH: 1100,
  MAX_ROT_Y_DEG: 54,
  MAX_ROT_X_DEG: 24,
  /** Damped spring constant pulling released hologram smoothly back to center */
  SPRING_STIFFNESS: 15.5,
  /** Velocity damping factor (zeta ~ 0.62 for smooth, tactile settle) */
  SPRING_DAMPING: 4.9,
  /** Inertial decay while actively dragging */
  DRAG_VELOCITY_BLEND: 0.35,
} as const;

/** Clamp a numeric value to [min, max]. */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** Silky sinusoidal ease-in-out for deep cinematic camera motion. */
export function easeInOutSine(t: number): number {
  const c = clamp(t, 0, 1);
  return -(Math.cos(Math.PI * c) - 1) / 2;
}

/** Smooth cubic ease-out curve for graceful camera zoom-out stabilization. */
export function easeOutCubic(t: number): number {
  const c = clamp(t, 0, 1);
  return 1 - Math.pow(1 - c, 3);
}

/** Cinematic slow-motion convergence curve: gentle acceleration, ultra-smooth settle. */
export function easeSlowMotionConverge(t: number): number {
  const c = clamp(t, 0, 1);
  return c < 0.5
    ? 4 * c * c * c
    : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

/** Smooth S-curve for opacity cross-fades. */
export function smoothstep(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

/**
 * Evaluates the unified slow-motion cosmic vortex entrance choreography:
 * - Stage 0 (vortex): all particles orbit together in a single slow-motion 3D cosmic stream
 *   accompanied by a smooth, deep camera zoom-in (0.74x -> 1.30x).
 * - Stage 1 (stage1): inner cosmic stream gracefully glides into "WELCOME" & "TO MY".
 * - Stage 2 (stage2): outer cyan-to-pink stream gracefully glides into "PORTFOLIO".
 * - Stage 3 (lockin -> interactive): subtle energy pulse + smooth camera zoom-out back to 1.00x
 *   as high-resolution interactive typography solidifies.
 */
export function getEntranceState(
  elapsedMs: number,
  reducedMotion = false,
): EntranceTimelineState {
  if (reducedMotion || elapsedMs >= TIMELINE.LOCKIN_END_MS) {
    return {
      phase: 'interactive',
      vortexFlow: 0,
      stage1Progress: 1,
      stage2Progress: 1,
      solidOpacity: 1,
      hudOpacity: 1,
      cameraScale: 1,
      pulseGlow: 0,
      isInteractive: true,
    };
  }

  const t = Math.max(0, elapsedMs);

  const stage1Raw =
    (t - TIMELINE.STAGE1_START_MS) /
    (TIMELINE.STAGE1_END_MS - TIMELINE.STAGE1_START_MS);
  const stage2Raw =
    (t - TIMELINE.STAGE2_START_MS) /
    (TIMELINE.STAGE2_END_MS - TIMELINE.STAGE2_START_MS);
  const lockinRaw =
    (t - TIMELINE.LOCKIN_START_MS) /
    (TIMELINE.LOCKIN_END_MS - TIMELINE.LOCKIN_START_MS);

  const stage1Progress = easeSlowMotionConverge(stage1Raw);
  const stage2Progress = easeSlowMotionConverge(stage2Raw);

  // Cohesive cosmic vortex flow stays luminous during intro and tapers gently as text settles
  const vortexFlow =
    t < TIMELINE.STAGE2_START_MS
      ? 1
      : 1 - smoothstep((t - TIMELINE.STAGE2_START_MS) / 1900);

  // Smooth, deep cinematic camera zoom-in (0.74x -> 1.30x) during the vortex & convergence,
  // followed by a silky camera zoom-out (1.30x -> 1.00x) as the typography stabilizes.
  let cameraScale = 1;
  if (t < TIMELINE.ZOOM_OUT_START_MS) {
    const zoomInT = clamp(t / TIMELINE.ZOOM_OUT_START_MS, 0, 1);
    cameraScale = 0.74 + 0.56 * easeInOutSine(zoomInT);
  } else {
    const zoomOutT = clamp(
      (t - TIMELINE.ZOOM_OUT_START_MS) /
        (TIMELINE.LOCKIN_END_MS - TIMELINE.ZOOM_OUT_START_MS),
      0,
      1,
    );
    cameraScale = 1.3 - 0.3 * easeOutCubic(zoomOutT);
  }

  // Subtle radial luminescence glow cresting gently when the lock-in pulse radiates
  const pulseElapsed = t - TIMELINE.PULSE_TRIGGER_MS;
  const pulseGlow =
    pulseElapsed >= 0 && pulseElapsed <= 900
      ? Math.sin((pulseElapsed / 900) * Math.PI) * 0.65
      : 0;

  const solidOpacity = smoothstep(lockinRaw);
  const hudOpacity = smoothstep((lockinRaw - 0.2) / 0.8);

  let phase: EntrancePhase = 'vortex';
  if (t >= TIMELINE.LOCKIN_START_MS) {
    phase = 'lockin';
  } else if (t >= TIMELINE.STAGE2_START_MS) {
    phase = 'stage2';
  } else if (t >= TIMELINE.STAGE1_START_MS) {
    phase = 'stage1';
  }

  return {
    phase,
    vortexFlow,
    stage1Progress,
    stage2Progress,
    solidOpacity,
    hudOpacity,
    cameraScale,
    pulseGlow,
    isInteractive: false,
  };
}

/**
 * Projects a 3D point (x, y, z) relative to the hero center into 2D screen space.
 * Uses the exact W3C CSS Transforms Level 2 matrix order:
 *   perspective(focalLength) * rotateX(rotXDeg) * rotateY(rotYDeg)
 * multiplied by cameraScale so Canvas particles align pixel-for-pixel with
 * the synchronized 3D typography layer.
 */
export function project3D(
  x: number,
  y: number,
  z: number,
  rotXDeg: number,
  rotYDeg: number,
  focalLength: number,
  cx: number,
  cy: number,
  cameraScale = 1,
): ProjectedPoint {
  const radY = (rotYDeg * Math.PI) / 180;
  const radX = (rotXDeg * Math.PI) / 180;

  const cosY = Math.cos(radY);
  const sinY = Math.sin(radY);
  const cosX = Math.cos(radX);
  const sinX = Math.sin(radX);

  // Step 1: rotateY (yaw left/right)
  const x1 = x * cosY + z * sinY;
  const z1 = -x * sinY + z * cosY;

  // Step 2: rotateX (pitch tilt up/down)
  const y2 = y * cosX - z1 * sinX;
  const z2 = y * sinX + z1 * cosX;

  // Step 3: perspective projection (camera at z = +focalLength) + camera zoom
  const denom = Math.max(120, focalLength - z2);
  const scale = (focalLength / denom) * cameraScale;

  return {
    x: cx + x1 * scale,
    y: cy + y2 * scale,
    z: z2,
    scale,
  };
}

/**
 * Applies pointer drag deltas (CSS pixels) to the 3D rotation state with
 * smooth elastic resistance near the angular limits and velocity tracking
 * for realistic release inertia.
 */
export function applyDragDelta(
  state: RotationState,
  dx: number,
  dy: number,
  viewportWidth: number,
  viewportHeight: number,
  dtSec = 1 / 60,
): RotationState {
  const safeW = Math.max(320, viewportWidth);
  const safeH = Math.max(320, viewportHeight);
  const safeDt = clamp(dtSec, 0.004, 0.05);

  const rawDeltaY = (dx / safeW) * 125;
  const rawDeltaX = (-dy / safeH) * 72;

  const ratioY = Math.abs(state.rotY) / PHYSICS_CONSTANTS.MAX_ROT_Y_DEG;
  const ratioX = Math.abs(state.rotX) / PHYSICS_CONSTANTS.MAX_ROT_X_DEG;
  const resistY =
    Math.sign(rawDeltaY) === Math.sign(state.rotY)
      ? Math.max(0.18, 1 - ratioY * 0.72)
      : 1;
  const resistX =
    Math.sign(rawDeltaX) === Math.sign(state.rotX)
      ? Math.max(0.18, 1 - ratioX * 0.72)
      : 1;

  const deltaY = rawDeltaY * resistY;
  const deltaX = rawDeltaX * resistX;

  const nextRotY = clamp(
    state.rotY + deltaY,
    -PHYSICS_CONSTANTS.MAX_ROT_Y_DEG,
    PHYSICS_CONSTANTS.MAX_ROT_Y_DEG,
  );
  const nextRotX = clamp(
    state.rotX + deltaX,
    -PHYSICS_CONSTANTS.MAX_ROT_X_DEG,
    PHYSICS_CONSTANTS.MAX_ROT_X_DEG,
  );

  const instVelY = clamp(deltaY / safeDt, -260, 260);
  const instVelX = clamp(deltaX / safeDt, -140, 140);
  const blend = PHYSICS_CONSTANTS.DRAG_VELOCITY_BLEND;

  return {
    rotX: nextRotX,
    rotY: nextRotY,
    velX: state.velX * (1 - blend) + instVelX * blend,
    velY: state.velY * (1 - blend) + instVelY * blend,
  };
}

/**
 * Advances the 3D rotation spring-inertia physics by dtSec.
 */
export function stepRotationPhysics(
  state: RotationState,
  dtSec: number,
  isDragging: boolean,
): RotationState {
  const dt = clamp(dtSec, 0.001, 0.04);

  if (isDragging) {
    const holdDecay = Math.exp(-8 * dt);
    return {
      rotX: state.rotX,
      rotY: state.rotY,
      velX: state.velX * holdDecay,
      velY: state.velY * holdDecay,
    };
  }

  const k = PHYSICS_CONSTANTS.SPRING_STIFFNESS;
  const c = PHYSICS_CONSTANTS.SPRING_DAMPING;

  const accX = -k * state.rotX - c * state.velX;
  const accY = -k * state.rotY - c * state.velY;

  let velX = state.velX + accX * dt;
  let velY = state.velY + accY * dt;
  let rotX = clamp(
    state.rotX + velX * dt,
    -PHYSICS_CONSTANTS.MAX_ROT_X_DEG * 1.15,
    PHYSICS_CONSTANTS.MAX_ROT_X_DEG * 1.15,
  );
  let rotY = clamp(
    state.rotY + velY * dt,
    -PHYSICS_CONSTANTS.MAX_ROT_Y_DEG * 1.15,
    PHYSICS_CONSTANTS.MAX_ROT_Y_DEG * 1.15,
  );

  if (Math.abs(rotX) < 0.015 && Math.abs(velX) < 0.05) {
    rotX = 0;
    velX = 0;
  }
  if (Math.abs(rotY) < 0.015 && Math.abs(velY) < 0.05) {
    rotY = 0;
    velY = 0;
  }

  return { rotX, rotY, velX, velY };
}

/**
 * Computes the horizontal gradient color across "PORTFOLIO":
 * Electric Cyan (#22d3ee) -> Sky (#38bdf8) -> Indigo (#818cf8)
 * -> Neon Purple (#a855f7) -> Cyber Pink (#ec4899)
 */
const PORTFOLIO_STOPS: ReadonlyArray<{ pos: number; color: RGBColor }> = [
  { pos: 0.0, color: { r: 34, g: 211, b: 238 } },   // #22d3ee
  { pos: 0.24, color: { r: 56, g: 189, b: 248 } },  // #38bdf8
  { pos: 0.48, color: { r: 129, g: 140, b: 248 } }, // #818cf8
  { pos: 0.72, color: { r: 168, g: 85, b: 247 } },  // #a855f7
  { pos: 1.0, color: { r: 236, g: 72, b: 153 } },   // #ec4899
];

export function getPortfolioGradientColor(normalizedX: number): RGBColor {
  const t = clamp(normalizedX, 0, 1);

  for (let i = 0; i < PORTFOLIO_STOPS.length - 1; i++) {
    const left = PORTFOLIO_STOPS[i];
    const right = PORTFOLIO_STOPS[i + 1];
    if (t >= left.pos && t <= right.pos) {
      const localT = (t - left.pos) / (right.pos - left.pos);
      return {
        r: Math.round(left.color.r + (right.color.r - left.color.r) * localT),
        g: Math.round(left.color.g + (right.color.g - left.color.g) * localT),
        b: Math.round(left.color.b + (right.color.b - left.color.b) * localT),
      };
    }
  }

  return { ...PORTFOLIO_STOPS[PORTFOLIO_STOPS.length - 1].color };
}

/**
 * Computes the 3D dispersion force exerted on a particle by an expanding
 * click/tap sci-fi shockwave ring.
 */
export function computePulseForce(
  px: number,
  py: number,
  originX: number,
  originY: number,
  pulseAgeSec: number,
): ForceVector3D {
  if (pulseAgeSec < 0 || pulseAgeSec > 1.05) {
    return { fx: 0, fy: 0, fz: 0, intensity: 0 };
  }

  const waveSpeed = 780;
  const bandWidth = 115;
  const waveRadius = pulseAgeSec * waveSpeed;

  const dx = px - originX;
  const dy = py - originY;
  const dist = Math.hypot(dx, dy);
  const deltaFromRing = Math.abs(dist - waveRadius);

  if (deltaFromRing >= bandWidth) {
    return { fx: 0, fy: 0, fz: 0, intensity: 0 };
  }

  const ringFalloff = 1 - deltaFromRing / bandWidth;
  const ageFade = Math.max(0, 1 - pulseAgeSec / 1.05);
  const intensity = ringFalloff * ringFalloff * ageFade;

  const invDist = dist > 0.001 ? 1 / dist : 0;
  const dirX = dist > 0.001 ? dx * invDist : Math.cos(px * 0.13);
  const dirY = dist > 0.001 ? dy * invDist : Math.sin(py * 0.13);

  const push = intensity * 42;
  return {
    fx: dirX * push,
    fy: dirY * push,
    fz: intensity * 68,
    intensity,
  };
}

/**
 * Computes subtle magnetic repulsion + tangential shimmer when the cursor
 * hovers across the settled letterforms.
 */
export function computeHoverForce(
  px: number,
  py: number,
  cursorX: number,
  cursorY: number,
  radius = 115,
): ForceVector3D {
  const dx = px - cursorX;
  const dy = py - cursorY;
  const distSq = dx * dx + dy * dy;
  const radiusSq = radius * radius;

  if (distSq >= radiusSq || distSq < 0.0001) {
    return { fx: 0, fy: 0, fz: 0, intensity: 0 };
  }

  const dist = Math.sqrt(distSq);
  const norm = 1 - dist / radius;
  const intensity = norm * norm;

  const nx = dx / dist;
  const ny = dy / dist;

  const radialPush = intensity * 18;
  const swirl = intensity * 6;

  return {
    fx: nx * radialPush - ny * swirl,
    fy: ny * radialPush + nx * swirl,
    fz: intensity * 26,
    intensity,
  };
}
