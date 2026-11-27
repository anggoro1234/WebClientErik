/**
 * Offscreen HTML5 Canvas 2D text-to-particle target coordinate sampler.
 *
 * Renders the 3 stacked hero lines ("WELCOME", "TO MY", "PORTFOLIO") onto an
 * offscreen canvas using exact measured DOM typography metrics (or clean
 * responsive fallback metrics) and scans the alpha channel at an adaptive grid
 * stride to produce pixel-aligned 3D particle targets.
 */

import { getPortfolioGradientColor } from './physics';

export interface SampledParticleTarget {
  /** Target local X relative to hero text center */
  tx: number;
  /** Target local Y relative to hero text center */
  ty: number;
  /** Target local Z depth offset (0 on the primary holographic plane) */
  tz: number;
  /** Entrance morph group: 1 = "WELCOME" / "TO MY", 2 = "PORTFOLIO" */
  group: 1 | 2;
  /** Base RGB channels */
  r: number;
  g: number;
  b: number;
  /** Pre-formatted CSS fill color string for zero-allocation 60fps rendering */
  fillStyle: string;
  /** Visual radius in CSS pixels */
  size: number;
  /** Normalized horizontal position 0..1 for wave staggering */
  stagger: number;
}

export interface MeasuredLineSpec {
  text: string;
  group: 1 | 2;
  fontSize: number;
  letterSpacingPx: number;
  /** Optional horizontal scale factor matching extended display styling */
  scaleX?: number;
  /** Line center Y relative to hero viewport center */
  offsetY: number;
  /** Line center X relative to hero viewport center */
  offsetX: number;
}

export interface TextSampleResult {
  targets: SampledParticleTarget[];
  boundsWidth: number;
  boundsHeight: number;
}

/**
 * Deterministic fast hash for subtle organic particle size/depth variation
 * without triggering visual jitter across resizes.
 */
function seededUnit(x: number, y: number): number {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

/**
 * Computes responsive fallback line specs when DOM measurement refs are not
 * yet available (e.g., before layout paint).
 */
export function buildResponsiveLineSpecs(
  viewportWidth: number,
  viewportHeight: number,
): MeasuredLineSpec[] {
  const clampedW = Math.max(320, Math.min(viewportWidth, 1600));
  const clampedH = Math.max(480, viewportHeight);

  const baseFont = Math.min(
    clampedW * (clampedW < 640 ? 0.088 : 0.068),
    clampedH * 0.135,
    98,
  );
  const lineGap = baseFont * 1.15;

  return [
    {
      text: 'WELCOME',
      group: 1,
      fontSize: baseFont,
      letterSpacingPx: baseFont * 0.04,
      scaleX: 1.12,
      offsetX: 0,
      offsetY: -lineGap,
    },
    {
      text: 'TO MY',
      group: 1,
      fontSize: baseFont,
      letterSpacingPx: baseFont * 0.045,
      scaleX: 1.12,
      offsetX: 0,
      offsetY: 0,
    },
    {
      text: 'PORTFOLIO',
      group: 2,
      fontSize: baseFont * 0.96,
      letterSpacingPx: baseFont * 0.032,
      scaleX: 1.12,
      offsetX: 0,
      offsetY: lineGap,
    },
  ];
}

/**
 * Draws a line of text with explicit character spacing and horizontal scale
 * onto a 2D context, centered around (centerX, centerY).
 */
function drawTrackedCenteredText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  centerY: number,
  letterSpacingPx: number,
  scaleX: number,
): { minX: number; maxX: number } {
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const unscaledTotal =
    widths.reduce((acc, w) => acc + w, 0) +
    Math.max(0, chars.length - 1) * letterSpacingPx;

  ctx.save();
  ctx.translate(centerX, centerY);
  ctx.scale(scaleX, 1);

  let cursorX = -unscaledTotal / 2;
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const w = widths[i];
    ctx.fillText(ch, cursorX + w / 2, 0);
    ctx.strokeText(ch, cursorX + w / 2, 0);
    cursorX += w + letterSpacingPx;
  }

  ctx.restore();

  const scaledHalf = (unscaledTotal * scaleX) / 2;
  return { minX: centerX - scaledHalf, maxX: centerX + scaledHalf };
}

/**
 * Samples crisp pixel-aligned particle coordinates for all 3 hero lines.
 */
export function sampleHeroTextParticles(
  viewportWidth: number,
  viewportHeight: number,
  measuredLines?: MeasuredLineSpec[],
): TextSampleResult {
  const width = Math.max(320, Math.round(viewportWidth));
  const height = Math.max(320, Math.round(viewportHeight));

  const offscreen = document.createElement('canvas');
  offscreen.width = width;
  offscreen.height = height;
  const ctx = offscreen.getContext('2d', { willReadFrequently: true });

  if (!ctx) {
    return { targets: [], boundsWidth: width * 0.7, boundsHeight: height * 0.4 };
  }

  const lines =
    measuredLines && measuredLines.length === 3
      ? measuredLines
      : buildResponsiveLineSpecs(width, height);

  const cx = width / 2;
  const cy = height / 2;

  // Adaptive stride targets ~1,600–2,200 crisp particles on desktop and ~900–1,300
  // on mobile for silky 60fps across both GPU and CPU-rendered browsers.
  const stride = width < 520 ? 4 : width < 1024 ? 5 : 6;

  const targets: SampledParticleTarget[] = [];
  let minBoundX = Infinity;
  let maxBoundX = -Infinity;
  let minBoundY = Infinity;
  let maxBoundY = -Infinity;

  for (const line of lines) {
    ctx.clearRect(0, 0, width, height);
    ctx.font = `700 ${line.fontSize}px "Syncopate", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1, line.fontSize * 0.036);
    ctx.lineJoin = 'round';

    const scaleX = line.scaleX ?? 1.12;
    const span = drawTrackedCenteredText(
      ctx,
      line.text,
      cx + line.offsetX,
      cy + line.offsetY,
      line.letterSpacingPx,
      scaleX,
    );

    const pad = Math.ceil(line.fontSize * 0.9);
    const x0 = Math.max(0, Math.floor(span.minX - pad));
    const x1 = Math.min(width - 1, Math.ceil(span.maxX + pad));
    const y0 = Math.max(0, Math.floor(cy + line.offsetY - pad));
    const y1 = Math.min(height - 1, Math.ceil(cy + line.offsetY + pad));

    const scanW = Math.max(1, x1 - x0);
    const scanH = Math.max(1, y1 - y0);
    const imgData = ctx.getImageData(x0, y0, scanW, scanH).data;
    const spanWidth = Math.max(1, span.maxX - span.minX);

    for (let y = 0; y < scanH; y += stride) {
      for (let x = 0; x < scanW; x += stride) {
        const alpha = imgData[(y * scanW + x) * 4 + 3];
        if (alpha > 120) {
          const absX = x0 + x;
          const absY = y0 + y;
          const tx = absX - cx;
          const ty = absY - cy;

          minBoundX = Math.min(minBoundX, tx);
          maxBoundX = Math.max(maxBoundX, tx);
          minBoundY = Math.min(minBoundY, ty);
          maxBoundY = Math.max(maxBoundY, ty);

          const rand = seededUnit(absX, absY);
          const normX = Math.max(0, Math.min(1, (absX - span.minX) / spanWidth));

          let r = 255;
          let g = 255;
          let b = 255;

          if (line.group === 1) {
            if (rand > 0.78) {
              r = 186;
              g = 244;
              b = 255;
            }
          } else {
            const grad = getPortfolioGradientColor(normX);
            r = grad.r;
            g = grad.g;
            b = grad.b;
          }

          targets.push({
            tx,
            ty,
            tz: (rand - 0.5) * 4,
            group: line.group,
            r,
            g,
            b,
            fillStyle: `rgb(${r},${g},${b})`,
            size: (width < 640 ? 1.5 : 2.05) + rand * 0.95,
            stagger: normX * 0.65 + rand * 0.35,
          });
        }
      }
    }
  }

  const boundsWidth =
    maxBoundX > minBoundX ? maxBoundX - minBoundX : width * 0.7;
  const boundsHeight =
    maxBoundY > minBoundY ? maxBoundY - minBoundY : height * 0.4;

  return { targets, boundsWidth, boundsHeight };
}
