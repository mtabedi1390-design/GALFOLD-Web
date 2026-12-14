import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export interface SculptureControls {
  beta: number;
  tilt: number;
  playing: boolean;
  dir: 1 | -1;
  dist: number;
  mono: boolean;
}

interface DualProjectionSculptureProps {
  controlsRef: React.MutableRefObject<SculptureControls>;
  polarity: "positive" | "negative";
  reducedMotion: boolean;
  onBetaReadout: (beta: number) => void;
  onLoadProgress: (pct: number, ready: boolean) => void;
}

const U_AXIS = new THREE.Vector3(Math.SQRT1_2, 0, Math.SQRT1_2);
const X_AXIS = new THREE.Vector3(1, 0, 0);
const FOV = 14;
const BETA_LIMIT = 90;
const OMEGA = 5.0; // deg / sec gentle drift when playing

export function DualProjectionSculpture({
  controlsRef,
  polarity,
  reducedMotion,
  onBetaReadout,
  onLoadProgress,
}: DualProjectionSculptureProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const polarityRef = useRef(polarity);
  polarityRef.current = polarity;
  const reducedRef = useRef(reducedMotion);
  reducedRef.current = reducedMotion;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglFailed(true);
      onLoadProgress(100, true);
      return;
    }

    const canvas = renderer.domElement;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    const isMobile = window.innerWidth < 768;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const w0 = container.clientWidth || window.innerWidth;
    const h0 = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(FOV, w0 / Math.max(1, h0), 1, 500);
    camera.up.set(0, 0, 1);

    const group = new THREE.Group();
    scene.add(group);

    let points: THREE.Points | null = null;
    let geo: THREE.BufferGeometry | null = null;
    let mat: THREE.ShaderMaterial | null = null;
    let aborted = false;

    const loadCloud = async () => {
      try {
        const res = await fetch("/data/galfold.bin");
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const total = Number(res.headers.get("Content-Length")) || 6160000;

        let buf: ArrayBuffer;
        if (res.body) {
          const reader = res.body.getReader();
          const chunks: Uint8Array[] = [];
          let got = 0;
          while (true) {
            const { done, value } = await reader.read();
            if (done || aborted) break;
            if (value) {
              chunks.push(value);
              got += value.length;
              onLoadProgress(Math.min(99, Math.round((got / total) * 100)), false);
            }
          }
          if (aborted) return;
          const merged = new Uint8Array(got);
          let off = 0;
          for (const c of chunks) {
            merged.set(c, off);
            off += c.length;
          }
          buf = merged.buffer;
        } else {
          buf = await res.arrayBuffer();
        }
        if (aborted) return;

        const arr = new Float32Array(buf);
        const totalParticles = Math.floor(arr.length / 7);
        // On small mobile screens, thin stride=2 (110k particles) for silky 60fps
        const stride = isMobile ? 2 : 1;
        const n = Math.floor(totalParticles / stride);

        const pos = new Float32Array(n * 3);
        const col = new Float32Array(n * 3);
        const siz = new Float32Array(n);

        for (let i = 0; i < n; i++) {
          const src = i * stride * 7;
          pos[i * 3] = arr[src];
          pos[i * 3 + 1] = arr[src + 1];
          pos[i * 3 + 2] = arr[src + 2];
          col[i * 3] = arr[src + 3];
          col[i * 3 + 1] = arr[src + 4];
          col[i * 3 + 2] = arr[src + 5];
          siz[i] = arr[src + 6] * (stride === 2 ? 1.18 : 1.0);
        }

        geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
        geo.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
        geo.setAttribute("aSize", new THREE.BufferAttribute(siz, 1));

        mat = new THREE.ShaderMaterial({
          uniforms: {
            uScale: { value: 1000 },
            uSizeK: { value: 0.032 },
            uFocus: { value: controlsRef.current.dist },
            uMono: { value: 0 },
            uPolarity: { value: polarityRef.current === "negative" ? 1 : 0 },
          },
          vertexShader: `
            attribute vec3 aColor;
            attribute float aSize;
            uniform float uScale;
            uniform float uSizeK;
            uniform float uFocus;
            uniform float uMono;
            uniform float uPolarity;
            varying vec3 vColor;
            varying float vDim;

            void main() {
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              gl_Position = projectionMatrix * mv;
              float px = aSize * uSizeK * uScale / max(4.0, -mv.z);
              gl_PointSize = clamp(px, 1.05, 36.0);

              float lum = dot(aColor, vec3(0.30, 0.55, 0.15));
              vec3 posCol = mix(aColor, vec3(lum * 1.12), uMono);

              // Negative archival glass plate: map luminous stars to iron-gall / Prussian ink tones
              vec3 inkCore = vec3(0.11, 0.09, 0.08);
              vec3 inkAmber = vec3(0.50, 0.30, 0.10);
              vec3 inkBlue = vec3(0.14, 0.28, 0.42);
              float warmth = clamp((aColor.r - aColor.b) * 1.6 + 0.5, 0.0, 1.0);
              vec3 negCol = mix(inkBlue, mix(inkCore, inkAmber, warmth), clamp(lum * 0.65, 0.0, 1.0));
              negCol = mix(negCol, vec3(0.10, 0.095, 0.09), uMono);

              vColor = mix(posCol, negCol, uPolarity);
              float dz = -mv.z - uFocus;
              vDim = 1.0 / (1.0 + 0.011 * dz * dz);
            }
          `,
          fragmentShader: `
            uniform float uPolarity;
            varying vec3 vColor;
            varying float vDim;

            void main() {
              vec2 uv = gl_PointCoord - 0.5;
              float d = length(uv) * 2.0;
              if (d > 1.0) discard;
              float fall = exp(-d * d * 4.0) * smoothstep(1.0, 0.48, d);
              float a = fall * vDim;
              if (uPolarity > 0.5) {
                gl_FragColor = vec4(vColor, min(0.86, a * 0.68));
              } else {
                gl_FragColor = vec4(vColor * a, 1.0);
              }
            }
          `,
          blending: polarityRef.current === "negative" ? THREE.NormalBlending : THREE.AdditiveBlending,
          transparent: true,
          depthWrite: false,
          depthTest: false,
        });

        points = new THREE.Points(geo, mat);
        points.frustumCulled = false;
        group.add(points);
        onLoadProgress(100, true);
      } catch {
        if (!aborted) {
          setWebglFailed(true);
          onLoadProgress(100, true);
        }
      }
    };

    loadCloud();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const nextDpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
    };
    window.addEventListener("resize", onResize);

    const qBeta = new THREE.Quaternion();
    const qTilt = new THREE.Quaternion();
    let monoLevel = 0;
    let polLevel = polarityRef.current === "negative" ? 1 : 0;
    let last = performance.now();
    let rafId = 0;
    let readoutTimer = 0;

    const frame = (now: number) => {
      rafId = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const st = controlsRef.current;

      if (st.playing && !reducedRef.current) {
        st.beta += st.dir * OMEGA * dt;
        if (st.beta > BETA_LIMIT) {
          st.beta = BETA_LIMIT;
          st.dir = -1;
        } else if (st.beta < -BETA_LIMIT) {
          st.beta = -BETA_LIMIT;
          st.dir = 1;
        }
        st.tilt *= Math.pow(0.55, dt);
      }

      qBeta.setFromAxisAngle(U_AXIS, THREE.MathUtils.degToRad(st.beta));
      qTilt.setFromAxisAngle(X_AXIS, THREE.MathUtils.degToRad(st.tilt));
      group.quaternion.copy(qTilt).multiply(qBeta);

      // Fit full 30-unit wordmark cleanly inside narrow/portrait viewports
      const aspect = (container.clientWidth || window.innerWidth) / Math.max(1, container.clientHeight || window.innerHeight);
      const aspectBoost = aspect < 1.35 ? 1.35 / Math.max(0.58, aspect) : 1.0;
      const effDist = st.dist * aspectBoost;

      camera.position.set(0, -effDist, 0);
      camera.lookAt(0, 0, 0);

      if (mat) {
        const targetMono = st.mono ? 1 : 0;
        monoLevel += (targetMono - monoLevel) * Math.min(1, dt * 6);
        const targetPol = polarityRef.current === "negative" ? 1 : 0;
        polLevel += (targetPol - polLevel) * Math.min(1, dt * 6);

        const wantNeg = polLevel > 0.5;
        const desiredBlend = wantNeg ? THREE.NormalBlending : THREE.AdditiveBlending;
        if (mat.blending !== desiredBlend) {
          mat.blending = desiredBlend;
          mat.needsUpdate = true;
        }

        mat.uniforms.uFocus.value = effDist;
        mat.uniforms.uMono.value = monoLevel;
        mat.uniforms.uPolarity.value = polLevel;
        mat.uniforms.uScale.value =
          renderer.domElement.height / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
      }

      readoutTimer += dt;
      if (readoutTimer > 0.04) {
        readoutTimer = 0;
        onBetaReadout(st.beta);
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      aborted = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      if (geo) geo.dispose();
      if (mat) mat.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [controlsRef, onBetaReadout, onLoadProgress]);

  if (webglFailed) {
    return <SculptureFallback polarity={polarity} />;
  }

  return (
    <div
      ref={mountRef}
      className="h-full w-full"
      aria-hidden="true"
    />
  );
}

/** Graceful 2D Canvas fallback depicting the Cartwheel-inspired ring geometry when WebGL is unavailable */
function SculptureFallback({ polarity }: { polarity: "positive" | "negative" }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const w = (c.width = c.clientWidth || window.innerWidth);
    const h = (c.height = c.clientHeight || window.innerHeight);
    const neg = polarity === "negative";
    ctx.clearRect(0, 0, w, h);

    const cx = w * 0.5;
    const cy = h * 0.5;
    const R = Math.min(w, h) * 0.28;

    for (let i = 0; i < 2400; i++) {
      const t = i / 2400;
      const ring = t < 0.55 ? 1 : t < 0.8 ? 0.32 : t * 0.9;
      const th = i * 2.39996;
      const rad = R * ring * (1 + 0.08 * Math.cos(th - 0.6));
      const x = cx + Math.cos(th) * rad;
      const y = cy + Math.sin(th) * rad * 0.78;
      ctx.fillStyle = neg ? "rgba(21,20,18,0.4)" : "rgba(210,159,91,0.45)";
      ctx.fillRect(x, y, 1.6, 1.6);
    }
  }, [polarity]);

  return <canvas ref={ref} className="h-full w-full" aria-hidden="true" />;
}
