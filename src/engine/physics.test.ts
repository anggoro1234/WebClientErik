import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TIMELINE,
  PHYSICS_CONSTANTS,
  getEntranceState,
  project3D,
  applyDragDelta,
  stepRotationPhysics,
  getPortfolioGradientColor,
  computePulseForce,
  computeHoverForce,
} from './physics';

test('slow-motion cosmic vortex timeline zooms in deeply, converges sequentially, pulses softly, and zooms out cleanly to 1.0x', () => {
  const vortexStart = getEntranceState(150);
  const vortexMid = getEntranceState(TIMELINE.VORTEX_LEAD_MS - 150);
  assert.equal(vortexStart.phase, 'vortex');
  assert.equal(vortexStart.vortexFlow, 1);
  assert.equal(vortexStart.stage1Progress, 0);
  assert.ok(
    vortexStart.cameraScale < 0.85,
    'camera should begin wide in deep space before zooming in',
  );
  assert.ok(
    vortexMid.cameraScale > vortexStart.cameraScale,
    'camera should smoothly zoom inward during the slow-motion vortex',
  );

  const stage1 = getEntranceState(TIMELINE.STAGE1_START_MS + 900);
  assert.equal(stage1.phase, 'stage1');
  assert.ok(stage1.stage1Progress > 0 && stage1.stage1Progress < 1);
  assert.equal(stage1.stage2Progress, 0);

  const stage2 = getEntranceState(TIMELINE.STAGE2_START_MS + 900);
  assert.equal(stage2.phase, 'stage2');
  assert.ok(stage2.stage1Progress > 0.9);
  assert.ok(stage2.stage2Progress > 0 && stage2.stage2Progress < 1);
  assert.ok(
    stage2.cameraScale > 1.2,
    'camera should reach deep zoom-in peak prior to stabilization zoom-out',
  );

  const lockinPulse = getEntranceState(TIMELINE.PULSE_TRIGGER_MS + 420);
  assert.equal(lockinPulse.phase, 'lockin');
  assert.ok(lockinPulse.pulseGlow > 0.3, 'lock-in should emit a subtle luminous pulse glow');
  assert.ok(
    lockinPulse.cameraScale < stage2.cameraScale && lockinPulse.cameraScale > 1.0,
    'camera should smoothly zoom out toward 1.0 during lock-in',
  );

  const interactive = getEntranceState(TIMELINE.LOCKIN_END_MS + 50);
  assert.equal(interactive.phase, 'interactive');
  assert.equal(interactive.vortexFlow, 0);
  assert.equal(interactive.stage1Progress, 1);
  assert.equal(interactive.stage2Progress, 1);
  assert.equal(interactive.solidOpacity, 1);
  assert.equal(interactive.hudOpacity, 1);
  assert.equal(interactive.cameraScale, 1);
  assert.equal(interactive.pulseGlow, 0);
  assert.equal(interactive.isInteractive, true);
});

test('reduced motion skips straight to settled interactive state at 1.0x camera zoom', () => {
  const reduced = getEntranceState(0, true);
  assert.equal(reduced.phase, 'interactive');
  assert.equal(reduced.isInteractive, true);
  assert.equal(reduced.solidOpacity, 1);
  assert.equal(reduced.cameraScale, 1);
});

test('project3D matches W3C CSS perspective and cameraScale', () => {
  const cx = 720;
  const cy = 450;
  const focal = PHYSICS_CONSTANTS.FOCAL_LENGTH;

  const scaled = project3D(100, -50, 0, 0, 0, focal, cx, cy, 1.25);
  assert.equal(scaled.x, cx + 125);
  assert.equal(scaled.y, cy - 62.5);
  assert.equal(scaled.scale, 1.25);

  const rightSide = project3D(200, 0, 0, 0, 30, focal, cx, cy);
  const leftSide = project3D(-200, 0, 0, 0, 30, focal, cx, cy);
  assert.ok(rightSide.z < 0, 'right side should recede into negative Z');
  assert.ok(leftSide.z > 0, 'left side should advance into positive Z');
  assert.ok(leftSide.scale > rightSide.scale, 'closer side should project larger');
});

test('drag-to-rotate applies bounded 3D rotation and spring-back physics returns smoothly to rest', () => {
  let rot = { rotX: 0, rotY: 0, velX: 0, velY: 0 };

  for (let i = 0; i < 12; i++) {
    rot = applyDragDelta(rot, 24, -10, 1440, 900, 1 / 60);
  }

  assert.ok(rot.rotY > 15, 'horizontal drag should rotate around Y axis');
  assert.ok(rot.rotX > 2, 'upward drag should tilt around X axis');
  assert.ok(rot.velY > 0, 'drag should impart positive angular inertia');
  assert.ok(Math.abs(rot.rotY) <= PHYSICS_CONSTANTS.MAX_ROT_Y_DEG);
  assert.ok(Math.abs(rot.rotX) <= PHYSICS_CONSTANTS.MAX_ROT_X_DEG);

  const afterOneFrame = stepRotationPhysics(rot, 1 / 60, false);
  assert.ok(afterOneFrame.rotY > rot.rotY, 'initial inertia should briefly carry rotation');

  let settled = afterOneFrame;
  for (let i = 0; i < 240; i++) {
    settled = stepRotationPhysics(settled, 1 / 60, false);
  }
  assert.equal(settled.rotY, 0, 'Y rotation should spring back and snap cleanly to 0');
  assert.equal(settled.rotX, 0, 'X rotation should spring back and snap cleanly to 0');
});

test('portfolio gradient interpolates smoothly from electric cyan to neon purple to cyber pink', () => {
  const left = getPortfolioGradientColor(0);
  const mid = getPortfolioGradientColor(0.72);
  const right = getPortfolioGradientColor(1);

  assert.deepEqual(left, { r: 34, g: 211, b: 238 });
  assert.deepEqual(mid, { r: 168, g: 85, b: 247 });
  assert.deepEqual(right, { r: 236, g: 72, b: 153 });
});

test('click shockwave pulse and hover magnetic shimmer compute directional forces', () => {
  const pulse = computePulseForce(156, 0, 0, 0, 0.2);
  assert.ok(pulse.intensity > 0.7);
  assert.ok(pulse.fx > 0);
  assert.ok(pulse.fz > 0);

  const expired = computePulseForce(156, 0, 0, 0, 2.0);
  assert.equal(expired.intensity, 0);

  const near = computeHoverForce(50, 0, 0, 0, 115);
  assert.ok(near.intensity > 0);
  assert.ok(near.fx > 0);

  const far = computeHoverForce(300, 0, 0, 0, 115);
  assert.equal(far.intensity, 0);
});
