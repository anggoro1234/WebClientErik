import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import profilePortrait from '../assets/profile-portrait.webp';

interface Lanyard3DProps {
  name: string;
  role: string;
  skills?: string[];
}

// Physics constants
const NODES = 5;
const SEGMENTS = 72;
const DAMPING = 0.98;
const STIFFNESS = 0.5;
const GRAVITY = 9.8;

// Card dimensions
const CARD_WIDTH = 1.6;
const CARD_HEIGHT = 2.4;
const CARD_DEPTH = 0.018;
const STRAP_WIDTH = 0.34;

export const Lanyard3D: React.FC<Lanyard3DProps> = ({ name, role, skills = ['K3', 'Media', 'Ops'] }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!containerRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = null;

    const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 200);
    camera.position.set(0, 0, 12);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    containerRef.current.appendChild(canvas);

    // Lights
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
    keyLight.position.set(-2.5, 4, 6);
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.35);
    fillLight.position.set(3, -1, 4);
    scene.add(keyLight, fillLight);

    // Create card geometry
    const cardShape = new THREE.Shape();
    const radius = 0.1;
    const w = CARD_WIDTH;
    const h = CARD_HEIGHT;
    
    // Rounded rectangle
    cardShape.moveTo(-w/2 + radius, -h/2);
    cardShape.lineTo(w/2 - radius, -h/2);
    cardShape.quadraticCurveTo(w/2, -h/2, w/2, -h/2 + radius);
    cardShape.lineTo(w/2, h/2 - radius);
    cardShape.quadraticCurveTo(w/2, h/2, w/2 - radius, h/2);
    cardShape.lineTo(-w/2 + radius, h/2);
    cardShape.quadraticCurveTo(-w/2, h/2, -w/2, h/2 - radius);
    cardShape.lineTo(-w/2, -h/2 + radius);
    cardShape.quadraticCurveTo(-w/2, -h/2, -w/2 + radius, -h/2);

    // Card hole for strap
    const holePath = new THREE.Path();
    const holeW = STRAP_WIDTH;
    const holeH = 0.07;
    const holeY = h/2 - 0.13;
    holePath.moveTo(-holeW/2, holeY - holeH/2);
    holePath.lineTo(holeW/2, holeY - holeH/2);
    holePath.lineTo(holeW/2, holeY + holeH/2);
    holePath.lineTo(-holeW/2, holeY + holeH/2);
    holePath.lineTo(-holeW/2, holeY - holeH/2);
    cardShape.holes.push(holePath);

    const extrudeSettings = {
      depth: CARD_DEPTH,
      bevelEnabled: true,
      bevelThickness: 0.007,
      bevelSize: 0.007,
      bevelSegments: 5,
      curveSegments: 24
    };

    const cardGeometry = new THREE.ExtrudeGeometry(cardShape, extrudeSettings);
    cardGeometry.center();

    // Load texture
    const textureLoader = new THREE.TextureLoader();
    const cardTexture = textureLoader.load(profilePortrait);
    cardTexture.colorSpace = THREE.SRGBColorSpace;

    // Card materials
    const cardMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: cardTexture,
      roughness: 0.42,
      metalness: 0,
      side: THREE.DoubleSide
    });

    const card = new THREE.Mesh(cardGeometry, cardMaterial);
    scene.add(card);

    // Create strap/chain
    const strapCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 2, 0),
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, -1, 0),
      new THREE.Vector3(0, -2, 0)
    ]);

    const strapGeometry = new THREE.TubeGeometry(strapCurve, SEGMENTS, 0.015, 8, false);
    const strapMaterial = new THREE.MeshStandardMaterial({
      color: 0x666666,
      roughness: 0.68,
      metalness: 0.2
    });

    const strap = new THREE.Mesh(strapGeometry, strapMaterial);
    strap.position.y = 1.5;
    scene.add(strap);

    // Physics state
    const physics = {
      nodes: Array.from({ length: NODES }, () => new THREE.Vector3()),
      velocities: Array.from({ length: NODES }, () => new THREE.Vector3()),
      anchor: new THREE.Vector3(0, 2.5, 0),
      cardPos: new THREE.Vector3(0, 0, 0),
      cardVel: new THREE.Vector3(0, 0, 0),
      cardRot: new THREE.Quaternion(),
      cardAngular: new THREE.Vector3(),
      restLength: 0.5,
      grab: null as { point: THREE.Vector3; offset: THREE.Vector3; } | null
    };

    // Initialize physics
    for (let i = 0; i < NODES; i++) {
      physics.nodes[i].set(0, 2.5 - i * physics.restLength, 0);
    }
    physics.cardPos.copy(physics.nodes[NODES - 1]).y -= 1;

    // Raycaster for interaction
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    // Mouse handlers
    const onMouseDown = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObject(card);

      if (intersects.length > 0) {
        physics.grab = {
          point: intersects[0].point.clone(),
          offset: intersects[0].point.clone().sub(physics.cardPos)
        };
        canvas.style.cursor = 'grabbing';
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (physics.grab) {
        raycaster.setFromCamera(mouse, camera);
        const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
        const target = new THREE.Vector3();
        raycaster.ray.intersectPlane(plane, target);
        if (target) {
          physics.grab.point.copy(target);
        }
      } else {
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObject(card);
        canvas.style.cursor = intersects.length > 0 ? 'grab' : 'auto';
      }
    };

    const onMouseUp = () => {
      physics.grab = null;
      canvas.style.cursor = 'auto';
    };

    canvas.addEventListener('mousedown', onMouseDown);
    canvas.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('mouseup', onMouseUp);
    canvas.addEventListener('mouseleave', onMouseUp);

    // Physics update
    const updatePhysics = (dt: number) => {
      // Update nodes (chain)
      for (let i = 1; i < NODES; i++) {
        physics.velocities[i].y -= GRAVITY * dt;
        physics.velocities[i].multiplyScalar(DAMPING);
        physics.nodes[i].add(physics.velocities[i].clone().multiplyScalar(dt));
      }

      // Constraints
      physics.nodes[0].copy(physics.anchor);
      for (let iter = 0; iter < 5; iter++) {
        for (let i = 0; i < NODES - 1; i++) {
          const delta = physics.nodes[i + 1].clone().sub(physics.nodes[i]);
          const dist = delta.length();
          const diff = (dist - physics.restLength) / dist;
          const correction = delta.multiplyScalar(diff * STIFFNESS * 0.5);
          if (i > 0) physics.nodes[i].add(correction);
          physics.nodes[i + 1].sub(correction);
        }
      }

      // Update velocities
      for (let i = 1; i < NODES; i++) {
        physics.velocities[i].copy(physics.nodes[i]).sub(physics.nodes[i]).divideScalar(dt);
      }

      // Card physics
      if (physics.grab) {
        physics.cardPos.lerp(physics.grab.point.clone().sub(physics.grab.offset), 0.3);
        physics.cardVel.set(0, 0, 0);
      } else {
        physics.cardVel.y -= GRAVITY * dt;
        physics.cardVel.multiplyScalar(DAMPING);
        physics.cardPos.add(physics.cardVel.clone().multiplyScalar(dt));
        
        // Attach to last node
        const target = physics.nodes[NODES - 1].clone();
        target.y -= 1;
        const delta = target.sub(physics.cardPos);
        physics.cardPos.add(delta.multiplyScalar(0.1));
      }

      card.position.copy(physics.cardPos);
      card.quaternion.copy(physics.cardRot);

      // Update strap curve
      const points = physics.nodes.map(n => n.clone());
      points.push(physics.cardPos.clone().add(new THREE.Vector3(0, 1, 0)));
      strapCurve.points = points;
      strapGeometry.dispose();
      const newStrapGeometry = new THREE.TubeGeometry(strapCurve, SEGMENTS, 0.015, 8, false);
      strap.geometry = newStrapGeometry;
    };

    // Animation loop
    let lastTime = performance.now();
    const animate = () => {
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 1/30);
      lastTime = now;

      updatePhysics(dt);
      renderer.render(scene, camera);
      animationId = requestAnimationFrame(animate);
    };

    let animationId = requestAnimationFrame(animate);

    // Resize handler
    const handleResize = () => {
      if (!containerRef.current) return;
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(containerRef.current);
    handleResize();

    // Cleanup
    return () => {
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      canvas.removeEventListener('mousedown', onMouseDown);
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('mouseup', onMouseUp);
      canvas.removeEventListener('mouseleave', onMouseUp);
      cardGeometry.dispose();
      strapGeometry.dispose();
      cardMaterial.dispose();
      strapMaterial.dispose();
      cardTexture.dispose();
      renderer.dispose();
      containerRef.current?.removeChild(canvas);
    };
  }, []);

  if (!mounted) return null;

  return (
    <div 
      ref={containerRef} 
      className="fixed left-8 top-8 w-64 h-96 pointer-events-auto z-20"
      style={{ touchAction: 'none' }}
    />
  );
};
