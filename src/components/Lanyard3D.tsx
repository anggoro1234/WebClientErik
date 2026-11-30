import { useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, RoundedBox } from '@react-three/drei';
import {
  BallCollider,
  CuboidCollider,
  Physics,
  RigidBody,
  useRopeJoint,
  useSphericalJoint,
  type RapierRigidBody,
} from '@react-three/rapier';
import profilePortrait from '../assets/profile-portrait.webp';

/* ------------------------------------------------------------------ */
/* Ukuran dunia 3D                                                      */
/* ------------------------------------------------------------------ */
const CARD_W = 1.6;
const CARD_H = 2.25;
const ANCHOR_Y = 4;
const ROPE_LEN = 0.6;
const CLIP_OFFSET = 1.4; // jarak titik gantung ke pusat kartu (di dalam klip hitam)
const RIBBON_HALF = 0.12; // setengah lebar pita tali
const RIBBON_SEGMENTS = 40;
const VIEW_MIN_H = 4.7; // tinggi dunia yang harus selalu terlihat
const VIEW_MIN_W = 2.9; // lebar dunia yang harus selalu terlihat
const VIEW_TOP = ANCHOR_Y - 0.5; // titik gantung ada di atas layar, jadi tali tidak punya ujung yang terlihat
const FOV = 25;

/* ------------------------------------------------------------------ */
/* Tekstur kartu (digambar dengan canvas 2D)                            */
/* ------------------------------------------------------------------ */
const TEX_W = 800;
const TEX_H = Math.round((TEX_W * CARD_H) / CARD_W); // 1125
const TEX_SCALE = 2; // tekstur digambar 2x lebih rapat (1600 x 2250 px)
const TEX_RADIUS = Math.round((0.08 / CARD_W) * TEX_W);

const NAVY = '#10182B';
const ORANGE = '#F45A0A';
const GOLD = '#FFC52E';
const CREAM = '#FAF9F6';
const MUTED = '#737B88';

function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

interface CardInfo {
  name: string;
  role: string;
  skills: string[];
  idCode: string;
}

function drawFront(canvas: HTMLCanvasElement, img: HTMLImageElement | null, info: CardInfo) {
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(TEX_SCALE, 0, 0, TEX_SCALE, 0, 0);
  const W = TEX_W;
  const H = TEX_H;
  ctx.clearRect(0, 0, W, H);

  ctx.save();
  roundRectPath(ctx, 0, 0, W, H, TEX_RADIUS);
  ctx.clip();

  // dasar kartu
  ctx.fillStyle = CREAM;
  ctx.fillRect(0, 0, W, H);

  // header oranye
  const hg = ctx.createLinearGradient(0, 0, W, 0);
  hg.addColorStop(0, ORANGE);
  hg.addColorStop(1, GOLD);
  ctx.fillStyle = hg;
  ctx.fillRect(0, 0, W, 112);

  // lubang kartu
  ctx.fillStyle = 'rgba(16,24,43,0.55)';
  roundRectPath(ctx, W / 2 - 62, 26, 124, 22, 11);
  ctx.fill();

  ctx.fillStyle = '#fff';
  ctx.font = '700 30px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if ('letterSpacing' in ctx) (ctx as unknown as { letterSpacing: string }).letterSpacing = '8px';
  ctx.fillText('EMPLOYEE ID', W / 2 + 4, 82);
  if ('letterSpacing' in ctx) (ctx as unknown as { letterSpacing: string }).letterSpacing = '0px';

  // foto
  const px = (W - 440) / 2;
  const py = 150;
  const pw = 440;
  const ph = 560;
  ctx.save();
  roundRectPath(ctx, px, py, pw, ph, 28);
  ctx.clip();
  ctx.fillStyle = '#EAE8E2';
  ctx.fillRect(px, py, pw, ph);
  if (img) {
    const s = Math.max(pw / img.width, ph / img.height);
    const dw = img.width * s;
    const dh = img.height * s;
    const dx = px - (dw - pw) * 0.5;
    const dy = py - (dh - ph) * 0.2;
    ctx.drawImage(img, dx, dy, dw, dh);
  }
  ctx.restore();
  ctx.lineWidth = 8;
  ctx.strokeStyle = 'rgba(244,90,10,0.55)';
  roundRectPath(ctx, px, py, pw, ph, 28);
  ctx.stroke();

  // siku emas di foto
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(px - 14, py + 44);
  ctx.lineTo(px - 14, py - 14);
  ctx.lineTo(px + 44, py - 14);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(px + pw + 14, py + ph - 44);
  ctx.lineTo(px + pw + 14, py + ph + 14);
  ctx.lineTo(px + pw - 44, py + ph + 14);
  ctx.stroke();

  // nama
  ctx.fillStyle = NAVY;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '700 58px "Oswald", sans-serif';
  const nameLines = wrapLines(ctx, info.name.toUpperCase(), W - 120);
  nameLines.slice(0, 2).forEach((l, i) => ctx.fillText(l, W / 2, 790 + i * 62));

  // garis oranye
  const lg = ctx.createLinearGradient(W / 2 - 110, 0, W / 2 + 110, 0);
  lg.addColorStop(0, 'rgba(244,90,10,0)');
  lg.addColorStop(0.5, ORANGE);
  lg.addColorStop(1, 'rgba(244,90,10,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(W / 2 - 110, 886, 220, 5);

  // posisi
  ctx.fillStyle = MUTED;
  ctx.font = '500 22px "JetBrains Mono", monospace';
  if ('letterSpacing' in ctx) (ctx as unknown as { letterSpacing: string }).letterSpacing = '5px';
  ctx.fillText('POSITION', W / 2 + 2, 932);
  if ('letterSpacing' in ctx) (ctx as unknown as { letterSpacing: string }).letterSpacing = '0px';
  ctx.fillStyle = NAVY;
  ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
  const roleLines = wrapLines(ctx, info.role, W - 100);
  roleLines.slice(0, 2).forEach((l, i) => ctx.fillText(l, W / 2, 974 + i * 38));

  // tag skill
  ctx.font = '500 19px "JetBrains Mono", monospace';
  const tags = info.skills.slice(0, 3).map((s) => s.toUpperCase());
  const padX = 22;
  const widths = tags.map((t) => ctx.measureText(t).width + padX * 2);
  const gap = 12;
  let tx = (W - (widths.reduce((a, b) => a + b, 0) + gap * (tags.length - 1))) / 2;
  const ty = 1000;
  tags.forEach((t, i) => {
    ctx.fillStyle = '#EAE8E2';
    roundRectPath(ctx, tx, ty, widths[i], 34, 17);
    ctx.fill();
    ctx.strokeStyle = 'rgba(244,90,10,0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = NAVY;
    ctx.textBaseline = 'middle';
    ctx.fillText(t, tx + widths[i] / 2, ty + 18);
    tx += widths[i] + gap;
  });

  // footer
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, H - 66, W, 66);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(`ID: ${info.idCode}`, 60, H - 33);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  roundRectPath(ctx, W - 300, H - 42, 240, 18, 9);
  ctx.fill();
  const bg = ctx.createLinearGradient(W - 300, 0, W - 60, 0);
  bg.addColorStop(0, ORANGE);
  bg.addColorStop(1, GOLD);
  ctx.fillStyle = bg;
  roundRectPath(ctx, W - 300, H - 42, 240, 18, 9);
  ctx.fill();

  ctx.restore();

  // bingkai luar
  ctx.lineWidth = 10;
  ctx.strokeStyle = ORANGE;
  roundRectPath(ctx, 5, 5, W - 10, H - 10, TEX_RADIUS - 4);
  ctx.stroke();
}

function drawBack(canvas: HTMLCanvasElement, info: CardInfo) {
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(TEX_SCALE, 0, 0, TEX_SCALE, 0, 0);
  const W = TEX_W;
  const H = TEX_H;
  ctx.clearRect(0, 0, W, H);

  ctx.save();
  roundRectPath(ctx, 0, 0, W, H, TEX_RADIUS);
  ctx.clip();

  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 0, W, H);

  // grid blueprint
  ctx.strokeStyle = 'rgba(244,90,10,0.14)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= W; x += 50) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 50) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // header oranye
  const hg = ctx.createLinearGradient(0, 0, W, 0);
  hg.addColorStop(0, ORANGE);
  hg.addColorStop(1, GOLD);
  ctx.fillStyle = hg;
  ctx.fillRect(0, 0, W, 112);
  ctx.fillStyle = 'rgba(16,24,43,0.55)';
  roundRectPath(ctx, W / 2 - 62, 26, 124, 22, 11);
  ctx.fill();

  // lingkaran dengan inisial
  ctx.strokeStyle = ORANGE;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(W / 2, 400, 150, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,197,46,0.7)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(W / 2, 400, 176, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 150px "Oswald", sans-serif';
  const initials = info.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
  ctx.fillText(initials, W / 2, 410);

  ctx.font = '700 60px "Oswald", sans-serif';
  ctx.fillStyle = '#fff';
  ctx.textBaseline = 'alphabetic';
  const nameLines = wrapLines(ctx, info.name.toUpperCase(), W - 120);
  nameLines.slice(0, 2).forEach((l, i) => ctx.fillText(l, W / 2, 692 + i * 66));

  ctx.fillStyle = GOLD;
  ctx.font = '500 26px "JetBrains Mono", monospace';
  if ('letterSpacing' in ctx) (ctx as unknown as { letterSpacing: string }).letterSpacing = '4px';
  ctx.fillText(info.skills.join('  •  ').toUpperCase(), W / 2, 850);
  if ('letterSpacing' in ctx) (ctx as unknown as { letterSpacing: string }).letterSpacing = '0px';

  // barcode dekoratif
  let seed = 7;
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  let bx = 150;
  while (bx < W - 150) {
    const bw = 3 + Math.floor(rand() * 8);
    ctx.fillRect(bx, 900, bw, 90);
    bx += bw + 3 + Math.floor(rand() * 7);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.textBaseline = 'middle';
  ctx.fillText(info.idCode, W / 2, 1022);

  ctx.fillStyle = ORANGE;
  ctx.fillRect(0, H - 22, W, 22);

  ctx.restore();

  ctx.lineWidth = 10;
  ctx.strokeStyle = ORANGE;
  roundRectPath(ctx, 5, 5, W - 10, H - 10, TEX_RADIUS - 4);
  ctx.stroke();
}

function makeCanvasTexture(canvas: HTMLCanvasElement) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function drawBand(canvas: HTMLCanvasElement, label: string) {
  const ctx = canvas.getContext('2d')!;
  const W = canvas.width;
  const H = canvas.height;
  // kain hitam kebiruan dengan tenunan halus
  ctx.fillStyle = '#0b1120';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  for (let x = 0; x < W; x += 6) ctx.fillRect(x, 0, 2, H);
  // garis oranye di tepi
  ctx.fillStyle = ORANGE;
  ctx.fillRect(0, 18, W, 10);
  ctx.fillRect(0, H - 28, W, 10);
  // jahitan putus-putus
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  ctx.setLineDash([16, 12]);
  ctx.beginPath();
  ctx.moveTo(0, 48);
  ctx.lineTo(W, 48);
  ctx.moveTo(0, H - 48);
  ctx.lineTo(W, H - 48);
  ctx.stroke();
  ctx.setLineDash([]);
  // teks
  ctx.fillStyle = '#fff';
  ctx.font = '700 104px "Oswald", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  if ('letterSpacing' in ctx) (ctx as unknown as { letterSpacing: string }).letterSpacing = '10px';
  const text = label.toUpperCase();
  ctx.fillText(text, 80, H / 2 + 6);
  const w = ctx.measureText(text).width + 80;
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(w + 90, H / 2, 16, 0, Math.PI * 2);
  ctx.fill();
  if ('letterSpacing' in ctx) (ctx as unknown as { letterSpacing: string }).letterSpacing = '0px';
}

/* ------------------------------------------------------------------ */
/* Atur kamera supaya kartu selalu muat di container                    */
/* ------------------------------------------------------------------ */
function Responsive() {
  const { camera, size } = useThree();
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / Math.max(size.height, 1);
    const k = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const zByH = VIEW_MIN_H / k;
    const zByW = VIEW_MIN_W / (k * aspect);
    const z = Math.max(zByH, zByW);
    const visH = z * k;
    const visW = visH * aspect;
    const camY = VIEW_TOP - visH / 2;
    // di layar lebar titik gantung ada di sisi kanan, di layar sempit di tengah
    const anchorFrac = aspect > 1.2 ? 0.82 : 0.5;
    const camX = visW * (0.5 - anchorFrac);
    cam.position.set(camX, camY, z);
    cam.lookAt(camX, camY, 0);
    cam.updateProjectionMatrix();
  }, [camera, size.width, size.height]);
  return null;
}

/* ------------------------------------------------------------------ */
/* Tali + kartu dengan fisika                                           */
/* ------------------------------------------------------------------ */
interface BandProps {
  info: CardInfo;
  bandLabel: string;
}

function Band({ info, bandLabel }: BandProps) {
  const fixed = useRef<RapierRigidBody>(null);
  const j1 = useRef<RapierRigidBody>(null);
  const j2 = useRef<RapierRigidBody>(null);
  const j3 = useRef<RapierRigidBody>(null);
  const card = useRef<RapierRigidBody>(null);

  const vec = useMemo(() => new THREE.Vector3(), []);
  const ang = useMemo(() => new THREE.Vector3(), []);
  const rot = useMemo(() => new THREE.Vector3(), []);
  const dir = useMemo(() => new THREE.Vector3(), []);

  // pita tali 3D: lebarnya memuntir mengikuti putaran kartu
  const ribbon = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const n = RIBBON_SEGMENTS + 1;
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 2 * 3), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2 * 2), 2));
    const idx: number[] = [];
    for (let i = 0; i < RIBBON_SEGMENTS; i++) {
      const a = i * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    g.setIndex(idx);
    return g;
  }, []);
  const tmp = useMemo(
    () => ({
      pt: new THREE.Vector3(),
      prev: new THREE.Vector3(),
      tan: new THREE.Vector3(),
      w: new THREE.Vector3(),
      cardX: new THREE.Vector3(),
      q: new THREE.Quaternion(),
    }),
    [],
  );

  const [dragged, drag] = useState<THREE.Vector3 | false>(false);
  const [hovered, hover] = useState(false);

  const [curve] = useState(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
      ]),
  );
  curve.curveType = 'chordal';

  const segmentProps = {
    type: 'dynamic' as const,
    canSleep: true,
    colliders: false as const,
    angularDamping: 2,
    linearDamping: 2,
  };

  // tekstur
  const frontCanvas = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = TEX_W * TEX_SCALE;
    c.height = TEX_H * TEX_SCALE;
    return c;
  }, []);
  const backCanvas = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = TEX_W * TEX_SCALE;
    c.height = TEX_H * TEX_SCALE;
    return c;
  }, []);
  const bandCanvas = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 2048;
    c.height = 256;
    return c;
  }, []);
  const frontTex = useMemo(() => makeCanvasTexture(frontCanvas), [frontCanvas]);
  const backTex = useMemo(() => makeCanvasTexture(backCanvas), [backCanvas]);
  const bandTex = useMemo(() => {
    const t = new THREE.CanvasTexture(bandCanvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 16;
    return t;
  }, [bandCanvas]);

  useEffect(() => {
    let cancelled = false;
    const render = (img: HTMLImageElement | null) => {
      if (cancelled) return;
      drawFront(frontCanvas, img, info);
      drawBack(backCanvas, info);
      drawBand(bandCanvas, bandLabel);
      frontTex.needsUpdate = true;
      backTex.needsUpdate = true;
      bandTex.needsUpdate = true;
    };
    const fontsReady = Promise.all([
      document.fonts.load('700 58px "Oswald"'),
      document.fonts.load('500 22px "JetBrains Mono"'),
      document.fonts.load('700 32px "Plus Jakarta Sans"'),
    ]).catch(() => undefined);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const imgReady = new Promise<HTMLImageElement | null>((resolve) => {
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = profilePortrait;
    });
    render(null); // gambar awal supaya kartu tidak kosong
    Promise.all([fontsReady, imgReady]).then(([, loaded]) => render(loaded));
    return () => {
      cancelled = true;
    };
  }, [frontCanvas, backCanvas, bandCanvas, frontTex, backTex, bandTex, info, bandLabel]);

  // sambungan tali
  useRopeJoint(fixed as RefObject<RapierRigidBody>, j1 as RefObject<RapierRigidBody>, [[0, 0, 0], [0, 0, 0], ROPE_LEN]);
  useRopeJoint(j1 as RefObject<RapierRigidBody>, j2 as RefObject<RapierRigidBody>, [[0, 0, 0], [0, 0, 0], ROPE_LEN]);
  useRopeJoint(j2 as RefObject<RapierRigidBody>, j3 as RefObject<RapierRigidBody>, [[0, 0, 0], [0, 0, 0], ROPE_LEN]);
  useSphericalJoint(j3 as RefObject<RapierRigidBody>, card as RefObject<RapierRigidBody>, [
    [0, 0, 0],
    [0, CLIP_OFFSET, 0],
  ]);

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = dragged ? 'grabbing' : 'grab';
      return () => {
        document.body.style.cursor = 'auto';
      };
    }
  }, [hovered, dragged]);

  useEffect(() => {
    if (!dragged) return;
    const prev = document.body.style.userSelect;
    document.body.style.userSelect = 'none';
    return () => {
      document.body.style.userSelect = prev;
    };
  }, [dragged]);

  useFrame((state, delta) => {
    if (!fixed.current || !j1.current || !j2.current || !j3.current || !card.current) return;

    if (dragged) {
      // titik tarik = perpotongan sinar pointer dengan bidang z = 0 (bidang tempat tali digantung)
      vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera);
      dir.copy(vec).sub(state.camera.position).normalize();
      const t = -state.camera.position.z / dir.z;
      vec.copy(state.camera.position).addScaledVector(dir, t);
      [card, j1, j2, j3, fixed].forEach((ref) => ref.current?.wakeUp());
      card.current.setNextKinematicTranslation({
        x: vec.x - dragged.x,
        y: vec.y - dragged.y,
        z: vec.z - dragged.z,
      });
    }

    // pengaman: kalau fisika rusak (NaN atau terlempar jauh), kembalikan semuanya ke posisi awal
    const cp = card.current.translation();
    if (!Number.isFinite(cp.x + cp.y + cp.z) || Math.abs(cp.x) > 30 || Math.abs(cp.y) > 30 || Math.abs(cp.z) > 30) {
      const parts: [RefObject<RapierRigidBody | null>, number][] = [
        [fixed, 0],
        [j1, 0.3],
        [j2, 0.6],
        [j3, 0.9],
        [card, 1.2],
      ];
      parts.forEach(([ref, dx]) => {
        const b = ref.current;
        if (!b) return;
        b.setTranslation({ x: dx, y: ANCHOR_Y, z: 0 }, true);
        b.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
        b.setLinvel({ x: 0, y: 0, z: 0 }, true);
        b.setAngvel({ x: 0, y: 0, z: 0 }, true);
      });
      drag(false);
      return;
    }

    // gambar tali mengikuti sendi
    curve.points[0].copy(j3.current.translation() as THREE.Vector3);
    curve.points[1].copy(j2.current.translation() as THREE.Vector3);
    curve.points[2].copy(j1.current.translation() as THREE.Vector3);
    curve.points[3].copy(fixed.current.translation() as THREE.Vector3);

    // bangun pita: lebar di ujung kartu searah sumbu X kartu, di atas searah sumbu X dunia
    const q = card.current.rotation();
    tmp.q.set(q.x, q.y, q.z, q.w);
    tmp.cardX.set(1, 0, 0).applyQuaternion(tmp.q);
    const posArr = ribbon.attributes.position.array as Float32Array;
    const uvArr = ribbon.attributes.uv.array as Float32Array;
    let run = 0;
    for (let i = 0; i <= RIBBON_SEGMENTS; i++) {
      const t = i / RIBBON_SEGMENTS;
      curve.getPoint(t, tmp.pt);
      curve.getTangent(t, tmp.tan);
      if (i > 0) run += tmp.pt.distanceTo(tmp.prev);
      tmp.prev.copy(tmp.pt);
      const k = (1 - t) * (1 - t);
      tmp.w.set(1 - k, 0, 0).addScaledVector(tmp.cardX, k);
      tmp.w.addScaledVector(tmp.tan, -tmp.w.dot(tmp.tan));
      if (tmp.w.lengthSq() < 1e-6) tmp.w.set(1, 0, 0);
      tmp.w.normalize().multiplyScalar(RIBBON_HALF);
      const o = i * 6;
      posArr[o] = tmp.pt.x - tmp.w.x;
      posArr[o + 1] = tmp.pt.y - tmp.w.y;
      posArr[o + 2] = tmp.pt.z - tmp.w.z;
      posArr[o + 3] = tmp.pt.x + tmp.w.x;
      posArr[o + 4] = tmp.pt.y + tmp.w.y;
      posArr[o + 5] = tmp.pt.z + tmp.w.z;
      const u = run / (RIBBON_HALF * 2 * 8);
      const uo = i * 4;
      uvArr[uo] = u;
      uvArr[uo + 1] = 0;
      uvArr[uo + 2] = u;
      uvArr[uo + 3] = 1;
    }
    ribbon.attributes.position.needsUpdate = true;
    ribbon.attributes.uv.needsUpdate = true;

    // kartu pelan-pelan menghadap depan lagi
    ang.copy(card.current.angvel() as THREE.Vector3);
    rot.copy(card.current.rotation() as unknown as THREE.Vector3);
    card.current.setAngvel({ x: ang.x, y: ang.y - rot.y * 0.25, z: ang.z }, true);
    void delta;
  });

  return (
    <>
      <group position={[0, ANCHOR_Y, 0]}>
        <RigidBody ref={fixed} {...segmentProps} type="fixed" />
        <RigidBody position={[0.3, 0, 0]} ref={j1} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[0.6, 0, 0]} ref={j2} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[0.9, 0, 0]} ref={j3} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody
          position={[1.2, 0, 0]}
          ref={card}
          {...segmentProps}
          type={dragged ? 'kinematicPosition' : 'dynamic'}
        >
          <CuboidCollider args={[CARD_W / 2, CARD_H / 2, 0.02]} />
          <group
            position={[0, -0.0, 0]}
            onPointerOver={() => hover(true)}
            onPointerOut={() => hover(false)}
            onPointerUp={(e) => {
              (e.target as Element).releasePointerCapture(e.pointerId);
              drag(false);
            }}
            onPointerDown={(e) => {
              (e.target as Element).setPointerCapture(e.pointerId);
              if (!card.current) return;
              drag(new THREE.Vector3().copy(e.point).sub(vec.copy(card.current.translation() as THREE.Vector3)));
            }}
          >
            {/* badan kartu */}
            <RoundedBox args={[CARD_W, CARD_H, 0.03]} radius={0.08} smoothness={4}>
              <meshStandardMaterial color="#e8e4da" roughness={0.6} metalness={0.05} />
            </RoundedBox>
            {/* sisi depan */}
            <mesh position={[0, 0, 0.0165]}>
              <planeGeometry args={[CARD_W, CARD_H]} />
              <meshBasicMaterial map={frontTex} transparent alphaTest={0.5} toneMapped={false} />
            </mesh>
            {/* sisi belakang */}
            <mesh position={[0, 0, -0.0165]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[CARD_W, CARD_H]} />
              <meshBasicMaterial map={backTex} transparent alphaTest={0.5} toneMapped={false} />
            </mesh>
            {/* klip plastik hitam tempat tali masuk */}
            <RoundedBox args={[0.32, 0.26, 0.07]} radius={0.045} smoothness={4} position={[0, 1.33, 0]}>
              <meshStandardMaterial color="#12161e" roughness={0.4} metalness={0.25} />
            </RoundedBox>
            {/* jepitan logam di klip */}
            <mesh position={[0, 1.37, 0]}>
              <boxGeometry args={[0.34, 0.035, 0.08]} />
              <meshStandardMaterial color="#d4d8df" metalness={1} roughness={0.25} />
            </mesh>
            {/* cincin logam yang menembus lubang kartu */}
            <mesh position={[0, 1.09, 0.035]}>
              <torusGeometry args={[0.1, 0.015, 16, 48]} />
              <meshStandardMaterial color="#e6e9ee" metalness={1} roughness={0.2} />
            </mesh>
          </group>
        </RigidBody>
      </group>

      <mesh geometry={ribbon} frustumCulled={false}>
        <meshBasicMaterial map={bandTex} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Komponen publik                                                      */
/* ------------------------------------------------------------------ */
interface Lanyard3DProps {
  name: string;
  role: string;
  skills?: string[];
  idCode?: string;
}

export function Lanyard3D({ name, role, skills = ['K3', 'Media', 'Ops'], idCode = 'TFN-2026' }: Lanyard3DProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(true);
  const [rootEl, setRootEl] = useState<HTMLElement | null>(null);
  const [coarse, setCoarse] = useState(false);

  const info = useMemo<CardInfo>(() => ({ name, role, skills, idCode }), [name, role, skills, idCode]);

  useEffect(() => {
    setRootEl(document.getElementById('root'));
    const mq = window.matchMedia('(pointer: coarse)');
    const update = () => setCoarse(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // hentikan simulasi saat hero tidak terlihat
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  if (!rootEl) return <div ref={wrapRef} className="lanyard3d-wrap" aria-hidden="true" />;

  return (
    <div ref={wrapRef} className="lanyard3d-wrap" aria-label="Interactive 3D ID card lanyard">
      <Canvas
        className="lanyard3d-canvas"
        camera={{ position: [0, 0, 13], fov: FOV }}
        dpr={[1, 2]}
        gl={{ alpha: true, antialias: true }}
        frameloop={active ? 'always' : 'never'}
        // Di desktop, event diterima dari #root supaya canvas tidak menutupi tombol dan navbar.
        // Di layar sentuh, canvas menerima event sendiri dengan touch-action pan-y agar halaman tetap bisa di-scroll.
        {...(coarse ? {} : { eventSource: rootEl })}
        style={{
          pointerEvents: coarse ? 'auto' : 'none',
          touchAction: coarse ? 'pan-y' : 'auto',
        }}
        onCreated={({ gl, setEvents }) => {
          gl.setClearColor(0x000000, 0);
          if (!coarse) {
            // Event datang dari #root, jadi posisi pointer harus dihitung relatif terhadap canvas
            // (perhitungan bawaan r3f tidak mengurangi posisi canvas di halaman).
            setEvents({
              compute: (event, state) => {
                const rect = gl.domElement.getBoundingClientRect();
                state.pointer.set(
                  ((event.clientX - rect.left) / rect.width) * 2 - 1,
                  -((event.clientY - rect.top) / rect.height) * 2 + 1,
                );
                state.raycaster.setFromCamera(state.pointer, state.camera);
              },
            });
          }
        }}
      >
        <Responsive />
        <ambientLight intensity={0.9} />
        <Physics gravity={[0, -40, 0]} timeStep={1 / 60} paused={!active}>
          <Band info={info} bandLabel={`${name} • ${skills.join(' • ')}`} />
        </Physics>
        <Environment blur={0.75}>
          <color attach="background" args={['#cfd3da']} />
          <Lightformer intensity={2} color="white" position={[0, -1, 5]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
          <Lightformer intensity={3} color="white" position={[-1, -1, 1]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
          <Lightformer intensity={3} color="white" position={[1, 1, 1]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
          <Lightformer intensity={10} color="white" position={[-10, 0, 14]} rotation={[0, Math.PI / 2, Math.PI / 3]} scale={[100, 10, 1]} />
        </Environment>
      </Canvas>
    </div>
  );
}

export default Lanyard3D;
