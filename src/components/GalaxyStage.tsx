import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { MorphologyId } from "../data/galfold";
import { generateGalaxyBuffers, type GalaxyBuffers } from "../engine/galaxyGenerator";
import { createSolarOptics } from "../engine/solarOptics";
import {
  GHOST_FRAGMENT,
  GHOST_VERTEX,
  STAR_FRAGMENT,
  STAR_VERTEX,
  TETHER_FRAGMENT,
  TETHER_VERTEX,
} from "../engine/galaxyShaders";

export interface StageTarget {
  morphology: MorphologyId;
  fold: number;
  uncertainty: number;
  showRays: boolean;
  showGhost: boolean;
  showFrame: boolean;
  sliceActive: boolean;
  sliceZ: number;
  azimuth: number;
  elevation: number;
  distance: number;
  /** Normalized horizontal screen shift (-0.5..0.5). Positive moves galaxy right. */
  shiftX: number;
  /** Normalized vertical screen shift (-0.5..0.5). Positive moves galaxy down. */
  shiftY: number;
  opacity: number;
  /** Enable the solar lens-flare pipeline only during the opening hero. */
  solarFlare?: boolean;
}

interface GalaxyStageProps {
  target: StageTarget;
  polarity: "positive" | "negative";
  reducedMotion: boolean;
  orbitOffset: { az: number; el: number };
}

function createReticleGeometry(half = 4.9): THREE.BufferGeometry {
  const pts: number[] = [];
  const push = (x1: number, y1: number, z1: number, x2: number, y2: number, z2: number) => {
    pts.push(x1, y1, z1, x2, y2, z2);
  };

  // Outer plate frame
  push(-half, -half, 0, half, -half, 0);
  push(half, -half, 0, half, half, 0);
  push(half, half, 0, -half, half, 0);
  push(-half, half, 0, -half, -half, 0);

  // Subtle edge vernier ticks
  const steps = 10;
  for (let i = 1; i < steps; i++) {
    const t = -half + (i / steps) * half * 2;
    const len = i === steps / 2 ? 0.28 : 0.13;
    push(t, -half, 0, t, -half + len, 0);
    push(t, half, 0, t, half - len, 0);
    push(-half, t, 0, -half + len, t, 0);
    push(half, t, 0, half - len, t, 0);
  }

  // Faint broken equatorial crosshairs (leaving nucleus clear)
  push(-half, 0, 0, -1.25, 0, 0);
  push(1.25, 0, 0, half, 0, 0);
  push(0, -half, 0, 0, -1.25, 0);
  push(0, 1.25, 0, 0, half, 0);

  // Outer calibration circle r = 4.25
  const segs = 96;
  const r = 4.25;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2;
    const a1 = ((i + 1) / segs) * Math.PI * 2;
    push(Math.cos(a0) * r, Math.sin(a0) * r, 0, Math.cos(a1) * r, Math.sin(a1) * r, 0);
  }

  // Inner dashed calibration circle r = 2.15
  const innerSegs = 64;
  const ri = 2.15;
  for (let i = 0; i < innerSegs; i += 2) {
    const a0 = (i / innerSegs) * Math.PI * 2;
    const a1 = ((i + 0.85) / innerSegs) * Math.PI * 2;
    push(Math.cos(a0) * ri, Math.sin(a0) * ri, 0, Math.cos(a1) * ri, Math.sin(a1) * ri, 0);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  return geo;
}

function createLosAxisGeometry(extent = 3.85): THREE.BufferGeometry {
  const pts: number[] = [];
  // Dashed-like segmented axis piercing through (0,0,0) along z_los
  const segs = 28;
  for (let i = 0; i < segs; i++) {
    if (i % 2 === 1) continue;
    const z0 = -extent + (i / segs) * extent * 2;
    const z1 = -extent + ((i + 0.72) / segs) * extent * 2;
    pts.push(0, 0, z0, 0, 0, z1);
  }
  // Tiny depth tick crossbars along z_los
  for (let z = -3; z <= 3; z += 1) {
    if (z === 0) continue;
    const s = 0.14;
    pts.push(-s, 0, z, s, 0, z);
    pts.push(0, -s, z, 0, s, z);
  }
  // Minimal chevron arrowheads indicating +z_los (toward observer) and -z_los (far)
  const a = 0.18;
  pts.push(-a, 0, extent - 0.24, 0, 0, extent, a, 0, extent - 0.24, 0, 0, extent);
  pts.push(-a, 0, -extent + 0.24, 0, 0, -extent, a, 0, -extent + 0.24, 0, 0, -extent);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  return geo;
}

function createSliceFrameGeometry(half = 4.7): THREE.BufferGeometry {
  const pts: number[] = [
    -half, -half, 0, half, -half, 0,
    half, -half, 0, half, half, 0,
    half, half, 0, -half, half, 0,
    -half, half, 0, -half, -half, 0,
    -half, 0, 0, -half + 0.45, 0, 0,
    half - 0.45, 0, 0, half, 0, 0,
    0, -half, 0, 0, -half + 0.45, 0,
    0, half - 0.45, 0, 0, half, 0,
  ];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  return geo;
}

function createBackgroundStars(count = 420): THREE.BufferGeometry {
  const pts = new Float32Array(count * 3);
  let seed = 918273;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < count; i++) {
    const r = 28 + rnd() * 34;
    const th = rnd() * Math.PI * 2;
    const ph = Math.acos(2 * rnd() - 1);
    pts[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pts[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
    pts[i * 3 + 2] = r * Math.cos(ph);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pts, 3));
  return geo;
}

export function GalaxyStage({
  target,
  polarity,
  reducedMotion,
  orbitOffset,
}: GalaxyStageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallback, setFallback] = useState(false);

  const targetRef = useRef(target);
  targetRef.current = target;
  const polarityRef = useRef(polarity);
  polarityRef.current = polarity;
  const reducedRef = useRef(reducedMotion);
  reducedRef.current = reducedMotion;
  const orbitRef = useRef(orbitOffset);
  orbitRef.current = orbitOffset;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      setFallback(true);
      return;
    }

    const isMobile = window.innerWidth < 768;
    const particleCount = isMobile ? 38000 : 72000;
    const tetherCount = isMobile ? 130 : 220;
    const ghostStride = 5;
    const ghostCount = Math.floor(particleCount / ghostStride);

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x08090c, 1);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      38,
      window.innerWidth / window.innerHeight,
      0.2,
      140
    );

    const solarOptics = createSolarOptics(renderer, scene, camera, isMobile);

    // Cache of generated morphologies (lazy)
    const cache = new Map<MorphologyId, GalaxyBuffers>();
    const getBuffers = (id: MorphologyId): GalaxyBuffers => {
      let b = cache.get(id);
      if (!b) {
        b = generateGalaxyBuffers(id, particleCount, tetherCount);
        cache.set(id, b);
      }
      return b;
    };

    const initial = getBuffers(targetRef.current.morphology);

    // ── Main 3D galaxy particle system ──
    const starGeo = new THREE.BufferGeometry();
    const posA = new Float32Array(initial.positions);
    const posB = new Float32Array(initial.positions);
    const colA = new Float32Array(initial.colors);
    const colB = new Float32Array(initial.colors);
    const metaA = new Float32Array(initial.meta);
    const metaB = new Float32Array(initial.meta);

    // Three.js requires a 'position' attribute for frustum/draw-count bookkeeping
    starGeo.setAttribute("position", new THREE.BufferAttribute(posA, 3));
    const attrPosA = new THREE.BufferAttribute(posA, 3);
    const attrPosB = new THREE.BufferAttribute(posB, 3);
    const attrColA = new THREE.BufferAttribute(colA, 3);
    const attrColB = new THREE.BufferAttribute(colB, 3);
    const attrMetaA = new THREE.BufferAttribute(metaA, 4);
    const attrMetaB = new THREE.BufferAttribute(metaB, 4);

    starGeo.setAttribute("aPosA", attrPosA);
    starGeo.setAttribute("aPosB", attrPosB);
    starGeo.setAttribute("aColA", attrColA);
    starGeo.setAttribute("aColB", attrColB);
    starGeo.setAttribute("aMetaA", attrMetaA);
    starGeo.setAttribute("aMetaB", attrMetaB);
    starGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 12);

    const starMat = new THREE.ShaderMaterial({
      vertexShader: STAR_VERTEX,
      fragmentShader: STAR_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uMorph: { value: 1 },
        uFold: { value: targetRef.current.fold },
        uUncertainty: { value: 0 },
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
        uSizeScale: { value: isMobile ? 1.05 : 1.0 },
        uSliceActive: { value: 0 },
        uSliceZ: { value: 0 },
        uSliceWidth: { value: 0.42 },
        uPolarity: { value: polarityRef.current === "negative" ? 1 : 0 },
        uOpacity: { value: targetRef.current.opacity },
      },
    });
    const starPoints = new THREE.Points(starGeo, starMat);
    starPoints.frustumCulled = false;
    scene.add(starPoints);

    // ── Ghost 2D sky-plate footprint (pinned at z = 0) ──
    const ghostGeo = new THREE.BufferGeometry();
    const gPosA = new Float32Array(ghostCount * 3);
    const gPosB = new Float32Array(ghostCount * 3);
    const gMetaA = new Float32Array(ghostCount * 4);
    const gMetaB = new Float32Array(ghostCount * 4);
    const fillGhost = (src: GalaxyBuffers, outP: Float32Array, outM: Float32Array) => {
      for (let i = 0; i < ghostCount; i++) {
        const si = i * ghostStride;
        outP[i * 3] = src.positions[si * 3];
        outP[i * 3 + 1] = src.positions[si * 3 + 1];
        outP[i * 3 + 2] = 0;
        outM[i * 4] = src.meta[si * 4];
        outM[i * 4 + 1] = src.meta[si * 4 + 1];
        outM[i * 4 + 2] = src.meta[si * 4 + 2];
        outM[i * 4 + 3] = src.meta[si * 4 + 3];
      }
    };
    fillGhost(initial, gPosA, gMetaA);
    fillGhost(initial, gPosB, gMetaB);

    ghostGeo.setAttribute("position", new THREE.BufferAttribute(gPosA, 3));
    const gAttrPosA = new THREE.BufferAttribute(gPosA, 3);
    const gAttrPosB = new THREE.BufferAttribute(gPosB, 3);
    const gAttrMetaA = new THREE.BufferAttribute(gMetaA, 4);
    const gAttrMetaB = new THREE.BufferAttribute(gMetaB, 4);
    ghostGeo.setAttribute("aPosA", gAttrPosA);
    ghostGeo.setAttribute("aPosB", gAttrPosB);
    ghostGeo.setAttribute("aMetaA", gAttrMetaA);
    ghostGeo.setAttribute("aMetaB", gAttrMetaB);
    ghostGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 10);

    const ghostMat = new THREE.ShaderMaterial({
      vertexShader: GHOST_VERTEX,
      fragmentShader: GHOST_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uMorph: { value: 1 },
        uFold: { value: targetRef.current.fold },
        uTime: { value: 0 },
        uPixelRatio: { value: dpr },
        uGhostOpacity: { value: 0.24 },
        uPolarity: { value: polarityRef.current === "negative" ? 1 : 0 },
      },
    });
    const ghostPoints = new THREE.Points(ghostGeo, ghostMat);
    ghostPoints.frustumCulled = false;
    scene.add(ghostPoints);

    // ── Hairline projection-ray tethers ──
    const tetherGeo = new THREE.BufferGeometry();
    const tPosA = new Float32Array(tetherCount * 2 * 3);
    const tPosB = new Float32Array(tetherCount * 2 * 3);
    const tEnd = new Float32Array(tetherCount * 2);
    const fillTethers = (src: GalaxyBuffers, outP: Float32Array) => {
      for (let i = 0; i < tetherCount; i++) {
        const idx = src.tetherIndices[i];
        const x = src.positions[idx * 3];
        const y = src.positions[idx * 3 + 1];
        const z = src.positions[idx * 3 + 2];
        const o = i * 6;
        outP[o] = x;
        outP[o + 1] = y;
        outP[o + 2] = z;
        outP[o + 3] = x;
        outP[o + 4] = y;
        outP[o + 5] = z;
      }
    };
    for (let i = 0; i < tetherCount; i++) {
      tEnd[i * 2] = 0;
      tEnd[i * 2 + 1] = 1;
    }
    fillTethers(initial, tPosA);
    fillTethers(initial, tPosB);

    tetherGeo.setAttribute("position", new THREE.BufferAttribute(tPosA, 3));
    const tAttrPosA = new THREE.BufferAttribute(tPosA, 3);
    const tAttrPosB = new THREE.BufferAttribute(tPosB, 3);
    tetherGeo.setAttribute("aPosA", tAttrPosA);
    tetherGeo.setAttribute("aPosB", tAttrPosB);
    tetherGeo.setAttribute("aEnd", new THREE.BufferAttribute(tEnd, 1));
    tetherGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), 12);

    const tetherMat = new THREE.ShaderMaterial({
      vertexShader: TETHER_VERTEX,
      fragmentShader: TETHER_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uMorph: { value: 1 },
        uFold: { value: targetRef.current.fold },
        uTime: { value: 0 },
        uRayOpacity: { value: 0.24 },
        uPolarity: { value: polarityRef.current === "negative" ? 1 : 0 },
      },
    });
    const tetherLines = new THREE.LineSegments(tetherGeo, tetherMat);
    tetherLines.frustumCulled = false;
    scene.add(tetherLines);

    // ── 3D glass-plate reticle frame (z = 0) ──
    const reticleGeo = createReticleGeometry(4.95);
    const reticleMat = new THREE.LineBasicMaterial({
      color: 0xede8df,
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    });
    const reticle = new THREE.LineSegments(reticleGeo, reticleMat);
    scene.add(reticle);

    // Faint translucent glass-plate plane fill
    const platePlaneGeo = new THREE.PlaneGeometry(9.9, 9.9);
    const platePlaneMat = new THREE.MeshBasicMaterial({
      color: 0xede8df,
      transparent: true,
      opacity: 0.018,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const platePlane = new THREE.Mesh(platePlaneGeo, platePlaneMat);
    scene.add(platePlane);

    // ── Brass line-of-sight axis (z_los) ──
    const losGeo = createLosAxisGeometry(3.8);
    const losMat = new THREE.LineBasicMaterial({
      color: 0xd29f5b,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    const losAxis = new THREE.LineSegments(losGeo, losMat);
    scene.add(losAxis);

    // ── Tomographic slice frame ──
    const sliceGeo = createSliceFrameGeometry(4.75);
    const sliceMat = new THREE.LineBasicMaterial({
      color: 0xd29f5b,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const sliceFrame = new THREE.LineSegments(sliceGeo, sliceMat);
    scene.add(sliceFrame);

    // ── Sparse deep-field reference stars ──
    const bgGeo = createBackgroundStars(isMobile ? 220 : 420);
    const bgMat = new THREE.PointsMaterial({
      color: 0xd8d2c7,
      size: 0.12,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const bgStars = new THREE.Points(bgGeo, bgMat);
    scene.add(bgStars);

    // ── Live damped state ──
    let currentMorphId: MorphologyId = initial.id;
    let morphProgress = 1;

    const cur = {
      fold: targetRef.current.fold,
      uncertainty: targetRef.current.uncertainty,
      rayOpacity: targetRef.current.showRays ? 0.24 : 0,
      ghostOpacity: targetRef.current.showGhost ? 0.24 : 0,
      frameOpacity: targetRef.current.showFrame ? 1 : 0,
      sliceActive: targetRef.current.sliceActive ? 1 : 0,
      sliceZ: targetRef.current.sliceZ,
      azimuth: targetRef.current.azimuth,
      elevation: targetRef.current.elevation,
      distance: targetRef.current.distance,
      shiftX: targetRef.current.shiftX,
      shiftY: targetRef.current.shiftY,
      opacity: targetRef.current.opacity,
      polarity: polarityRef.current === "negative" ? 1 : 0,
      pointerX: 0,
      pointerY: 0,
    };

    const pointerTarget = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      if (reducedRef.current) return;
      pointerTarget.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerTarget.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h);
      solarOptics.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      starMat.uniforms.uPixelRatio.value = nextDpr;
      ghostMat.uniforms.uPixelRatio.value = nextDpr;
    };
    window.addEventListener("resize", onResize);

    const posBg = new THREE.Color(0x08090c);
    const negBg = new THREE.Color(0xece7dd);
    const tmpBg = new THREE.Color();
    const posInk = new THREE.Color(0xede8df);
    const negInk = new THREE.Color(0x151412);
    const posAccent = new THREE.Color(0xd29f5b);
    const negAccent = new THREE.Color(0x945d1c);

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const triggerMorph = (nextId: MorphologyId) => {
      const next = getBuffers(nextId);
      // Snapshot current interpolated buffer into A so mid-flight switches stay smooth
      const m = morphProgress >= 1 ? 1 : morphProgress * morphProgress * (3 - 2 * morphProgress);
      for (let i = 0; i < posA.length; i++) {
        posA[i] = posA[i] + (posB[i] - posA[i]) * m;
        colA[i] = colA[i] + (colB[i] - colA[i]) * m;
      }
      for (let i = 0; i < metaA.length; i++) {
        metaA[i] = metaA[i] + (metaB[i] - metaA[i]) * m;
      }
      posB.set(next.positions);
      colB.set(next.colors);
      metaB.set(next.meta);
      attrPosA.needsUpdate = true;
      attrPosB.needsUpdate = true;
      attrColA.needsUpdate = true;
      attrColB.needsUpdate = true;
      attrMetaA.needsUpdate = true;
      attrMetaB.needsUpdate = true;

      for (let i = 0; i < gPosA.length; i++) {
        gPosA[i] = gPosA[i] + (gPosB[i] - gPosA[i]) * m;
      }
      for (let i = 0; i < gMetaA.length; i++) {
        gMetaA[i] = gMetaA[i] + (gMetaB[i] - gMetaA[i]) * m;
      }
      fillGhost(next, gPosB, gMetaB);
      gAttrPosA.needsUpdate = true;
      gAttrPosB.needsUpdate = true;
      gAttrMetaA.needsUpdate = true;
      gAttrMetaB.needsUpdate = true;

      for (let i = 0; i < tPosA.length; i++) {
        tPosA[i] = tPosA[i] + (tPosB[i] - tPosA[i]) * m;
      }
      fillTethers(next, tPosB);
      tAttrPosA.needsUpdate = true;
      tAttrPosB.needsUpdate = true;

      currentMorphId = nextId;
      morphProgress = reducedRef.current ? 1 : 0;
    };

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      if (!reducedRef.current) {
        elapsed += dt;
      }

      const tgt = targetRef.current;
      if (tgt.morphology !== currentMorphId) {
        triggerMorph(tgt.morphology);
      }
      if (morphProgress < 1) {
        morphProgress = Math.min(1, morphProgress + dt * 0.92);
      }

      const damp = reducedRef.current ? 1 : 1 - Math.exp(-dt * 5.2);
      const slowDamp = reducedRef.current ? 1 : 1 - Math.exp(-dt * 3.8);

      cur.fold += (tgt.fold - cur.fold) * damp;
      cur.uncertainty += (tgt.uncertainty - cur.uncertainty) * damp;
      cur.rayOpacity += ((tgt.showRays ? 0.28 : 0) - cur.rayOpacity) * damp;
      cur.ghostOpacity += ((tgt.showGhost ? 0.28 : 0) - cur.ghostOpacity) * damp;
      cur.frameOpacity += ((tgt.showFrame ? 1 : 0) - cur.frameOpacity) * damp;
      cur.sliceActive += ((tgt.sliceActive ? 1 : 0) - cur.sliceActive) * damp;
      cur.sliceZ += (tgt.sliceZ - cur.sliceZ) * damp;
      cur.azimuth += (tgt.azimuth + orbitRef.current.az - cur.azimuth) * slowDamp;
      cur.elevation += (tgt.elevation + orbitRef.current.el - cur.elevation) * slowDamp;
      cur.distance += (tgt.distance - cur.distance) * slowDamp;
      cur.shiftX += (tgt.shiftX - cur.shiftX) * slowDamp;
      cur.shiftY += (tgt.shiftY - cur.shiftY) * slowDamp;
      cur.opacity += (tgt.opacity - cur.opacity) * damp;
      cur.polarity += ((polarityRef.current === "negative" ? 1 : 0) - cur.polarity) * damp;
      cur.pointerX += (pointerTarget.x - cur.pointerX) * (1 - Math.exp(-dt * 2.5));
      cur.pointerY += (pointerTarget.y - cur.pointerY) * (1 - Math.exp(-dt * 2.5));

      // Switch blending mode cleanly for negative archival plate vs luminous dark chamber
      const wantNeg = cur.polarity > 0.5;
      const desiredBlend = wantNeg ? THREE.NormalBlending : THREE.AdditiveBlending;
      if (starMat.blending !== desiredBlend) {
        starMat.blending = desiredBlend;
        starMat.needsUpdate = true;
        ghostMat.blending = desiredBlend;
        ghostMat.needsUpdate = true;
        tetherMat.blending = desiredBlend;
        tetherMat.needsUpdate = true;
      }

      tmpBg.copy(posBg).lerp(negBg, cur.polarity);
      renderer.setClearColor(tmpBg, 1);

      // Update shader uniforms
      starMat.uniforms.uMorph.value = morphProgress;
      starMat.uniforms.uFold.value = cur.fold;
      starMat.uniforms.uUncertainty.value = cur.uncertainty;
      starMat.uniforms.uTime.value = elapsed;
      starMat.uniforms.uSliceActive.value = cur.sliceActive;
      starMat.uniforms.uSliceZ.value = cur.sliceZ;
      starMat.uniforms.uPolarity.value = cur.polarity;
      starMat.uniforms.uOpacity.value = cur.opacity;

      ghostMat.uniforms.uMorph.value = morphProgress;
      ghostMat.uniforms.uFold.value = cur.fold;
      ghostMat.uniforms.uTime.value = elapsed;
      ghostMat.uniforms.uGhostOpacity.value = cur.ghostOpacity * cur.opacity;
      ghostMat.uniforms.uPolarity.value = cur.polarity;

      tetherMat.uniforms.uMorph.value = morphProgress;
      tetherMat.uniforms.uFold.value = cur.fold;
      tetherMat.uniforms.uTime.value = elapsed;
      tetherMat.uniforms.uRayOpacity.value = cur.rayOpacity * cur.opacity;
      tetherMat.uniforms.uPolarity.value = cur.polarity;

      // Update reticle & axes colors/opacities
      reticleMat.color.copy(posInk).lerp(negInk, cur.polarity);
      reticleMat.opacity = (0.11 + cur.fold * 0.08) * cur.frameOpacity * cur.opacity;
      platePlaneMat.color.copy(posInk).lerp(negInk, cur.polarity);
      platePlaneMat.opacity = (0.012 + cur.fold * 0.018) * cur.frameOpacity * cur.opacity;

      losMat.color.copy(posAccent).lerp(negAccent, cur.polarity);
      losMat.opacity = Math.max(0, (cur.fold - 0.08) / 0.92) * 0.52 * cur.frameOpacity * cur.opacity;
      losAxis.scale.z = Math.max(0.001, cur.fold);

      sliceMat.color.copy(posAccent).lerp(negAccent, cur.polarity);
      sliceMat.opacity = cur.sliceActive * 0.62 * cur.opacity;
      sliceFrame.position.z = cur.sliceZ;

      bgMat.color.copy(posInk).lerp(negInk, cur.polarity);
      bgMat.opacity = (wantNeg ? 0.16 : 0.24) * cur.opacity;

      // Spherical camera orbit (azimuth = 0, elevation = 0 looks straight down +Z_los at the flat sky plate)
      const az = cur.azimuth + cur.pointerX * 0.055;
      const el = Math.max(-1.25, Math.min(1.25, cur.elevation - cur.pointerY * 0.04));
      // Compensate for narrow portrait aspect ratios so the plate never clips horizontally
      const aspect = window.innerWidth / Math.max(1, window.innerHeight);
      const portraitBoost = aspect < 1 ? Math.min(1.65, 1 / Math.max(0.55, aspect * 1.08)) : 1;
      const d = cur.distance * portraitBoost;
      camera.position.set(
        d * Math.sin(az) * Math.cos(el),
        d * Math.sin(el),
        d * Math.cos(az) * Math.cos(el)
      );
      camera.lookAt(0, 0, 0);

      // Apply clean optical-axis view offset to frame the galaxy inside open apertures (e.g. Atlas)
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (Math.abs(cur.shiftX) > 0.001 || Math.abs(cur.shiftY) > 0.001) {
        camera.setViewOffset(w, h, -cur.shiftX * w, -cur.shiftY * h, w, h);
      } else {
        camera.clearViewOffset();
      }

      const solarActive = tgt.solarFlare === true;
      solarOptics.update({
        active: solarActive,
        fold: cur.fold,
        polarity: cur.polarity,
        camera,
        width: w,
        height: h,
      });

      if (solarActive) {
        solarOptics.render(dt);
      } else {
        renderer.setRenderTarget(null);
        renderer.clear(true, true, true);
        renderer.render(scene, camera);
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      starGeo.dispose();
      starMat.dispose();
      ghostGeo.dispose();
      ghostMat.dispose();
      tetherGeo.dispose();
      tetherMat.dispose();
      reticleGeo.dispose();
      reticleMat.dispose();
      platePlaneGeo.dispose();
      platePlaneMat.dispose();
      losGeo.dispose();
      losMat.dispose();
      sliceGeo.dispose();
      sliceMat.dispose();
      bgGeo.dispose();
      bgMat.dispose();
      solarOptics.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallback) {
    return <FallbackPlate polarity={polarity} fold={target.fold} />;
  }

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 z-0 pointer-events-none select-none"
      aria-hidden="true"
    />
  );
}

/** Graceful 2D Canvas fallback when WebGL is unavailable */
function FallbackPlate({
  polarity,
  fold,
}: {
  polarity: "positive" | "negative";
  fold: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const w = (c.width = window.innerWidth);
    const h = (c.height = window.innerHeight);
    const neg = polarity === "negative";
    ctx.fillStyle = neg ? "#ece7dd" : "#08090c";
    ctx.fillRect(0, 0, w, h);
    const cx = w / 2;
    const cy = h / 2;
    const scale = Math.min(w, h) * 0.32;
    const tilt = 0.45 + fold * 0.42;
    for (let i = 0; i < 2400; i++) {
      const t = i / 2400;
      const arm = i % 2;
      const r = Math.pow(t, 0.72) * scale;
      const ang = arm * Math.PI + t * 7.4 + ((i * 37) % 100) * 0.004;
      const x = cx + Math.cos(ang) * r;
      const y = cy + Math.sin(ang) * r * tilt;
      const a = (1 - t * 0.82) * 0.45;
      ctx.fillStyle = neg ? `rgba(21,20,18,${a})` : `rgba(237,232,223,${a})`;
      ctx.fillRect(x, y, 1.4, 1.4);
    }
  }, [polarity, fold]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none select-none"
      aria-hidden="true"
    />
  );
}
