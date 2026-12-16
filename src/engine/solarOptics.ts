import * as THREE from "three";
import {
  EffectComposer,
  EffectPass,
  GodRaysEffect,
  KernelSize,
  RenderPass,
} from "postprocessing";

const SOURCE_DEPTH = 0.993;
const HALO_DEPTH = 0.994;

interface SolarOpticsUpdate {
  active: boolean;
  fold: number;
  polarity: number;
  camera: THREE.PerspectiveCamera;
  width: number;
  height: number;
}

function ndcPoint(
  camera: THREE.PerspectiveCamera,
  x: number,
  y: number,
  z: number,
): THREE.Vector3 {
  return new THREE.Vector3(x, y, z).unproject(camera);
}

function worldRadiusFromNdc(
  camera: THREE.PerspectiveCamera,
  x: number,
  y: number,
  z: number,
  radiusNdc: number,
): number {
  const center = ndcPoint(camera, x, y, z);
  const edge = ndcPoint(camera, x, y + radiusNdc, z);
  return center.distanceTo(edge);
}

function makeRadialTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to create solar glow texture.");

  const gradient = context.createRadialGradient(128, 128, 1, 128, 128, 128);
  gradient.addColorStop(0, "rgba(255,255,248,1)");
  gradient.addColorStop(0.09, "rgba(255,241,215,0.96)");
  gradient.addColorStop(0.22, "rgba(255,214,157,0.64)");
  gradient.addColorStop(0.43, "rgba(237,171,103,0.22)");
  gradient.addColorStop(0.72, "rgba(220,151,91,0.055)");
  gradient.addColorStop(1, "rgba(220,151,91,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 256, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
}

function makeHexGhostTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to create lens ghost texture.");

  const center = 128;
  const radius = 112;
  const points: Array<[number, number]> = [];
  for (let i = 0; i < 6; i += 1) {
    const angle = (Math.PI / 3) * i - Math.PI / 6;
    points.push([
      center + Math.cos(angle) * radius,
      center + Math.sin(angle) * radius,
    ]);
  }

  context.save();
  context.beginPath();
  points.forEach(([x, y], index) => {
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  });
  context.closePath();
  context.clip();

  const fill = context.createRadialGradient(center, center, 8, center, center, 126);
  fill.addColorStop(0, "rgba(255,248,232,0.34)");
  fill.addColorStop(0.38, "rgba(244,224,194,0.16)");
  fill.addColorStop(0.8, "rgba(196,220,218,0.055)");
  fill.addColorStop(1, "rgba(196,220,218,0)");
  context.fillStyle = fill;
  context.fillRect(0, 0, 256, 256);
  context.restore();

  context.beginPath();
  points.forEach(([x, y], index) => {
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  });
  context.closePath();
  context.strokeStyle = "rgba(235,232,218,0.38)";
  context.lineWidth = 1.5;
  context.stroke();

  const inner = context.createRadialGradient(center, center, 0, center, center, 82);
  inner.addColorStop(0, "rgba(255,250,238,0.24)");
  inner.addColorStop(0.55, "rgba(239,220,190,0.055)");
  inner.addColorStop(1, "rgba(239,220,190,0)");
  context.fillStyle = inner;
  context.fillRect(0, 0, 256, 256);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
}

function makeAnamorphicTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 64;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Unable to create anamorphic streak texture.");

  const horizontal = context.createLinearGradient(0, 0, 512, 0);
  horizontal.addColorStop(0, "rgba(255,229,193,0)");
  horizontal.addColorStop(0.34, "rgba(255,226,187,0.035)");
  horizontal.addColorStop(0.48, "rgba(255,244,222,0.26)");
  horizontal.addColorStop(0.5, "rgba(255,255,245,0.8)");
  horizontal.addColorStop(0.52, "rgba(255,237,206,0.24)");
  horizontal.addColorStop(0.68, "rgba(255,218,178,0.03)");
  horizontal.addColorStop(1, "rgba(255,229,193,0)");
  context.fillStyle = horizontal;
  context.fillRect(0, 0, 512, 64);

  const vertical = context.createLinearGradient(0, 0, 0, 64);
  vertical.addColorStop(0, "rgba(255,255,255,0)");
  vertical.addColorStop(0.42, "rgba(255,244,224,0.06)");
  vertical.addColorStop(0.5, "rgba(255,255,248,0.6)");
  vertical.addColorStop(0.58, "rgba(255,244,224,0.06)");
  vertical.addColorStop(1, "rgba(255,255,255,0)");
  context.globalCompositeOperation = "destination-in";
  context.fillStyle = vertical;
  context.fillRect(0, 0, 512, 64);
  context.globalCompositeOperation = "source-over";

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  return texture;
}

export interface SolarOpticsController {
  setSize(width: number, height: number): void;
  update(input: SolarOpticsUpdate): void;
  render(deltaTime: number): void;
  dispose(): void;
}

/**
 * A single-camera solar rim, volumetric shafts and restrained optical ghosts.
 * The light source is masked by a depth-only disc, so the rays emerge around
 * a real silhouette instead of being painted as screen-space gradients.
 */
export function createSolarOptics(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera,
  isMobile: boolean,
): SolarOpticsController {
  const glowTexture = makeRadialTexture();
  const ghostTexture = makeHexGhostTexture();
  const streakTexture = makeAnamorphicTexture();

  // A genuinely three-dimensional photosphere, not a flat screen-space disc.
  // The HTML/SVG wordmark is composited above this scene and therefore masks
  // the part of the sphere that sits behind the D glyph.
  const sourceMaterial = new THREE.ShaderMaterial({
    uniforms: {
      uOpacity: { value: 0.78 },
      uPolarity: { value: 0 },
    },
    vertexShader: `
      varying vec3 vNormalView;
      varying vec3 vPositionLocal;
      void main() {
        vNormalView = normalize(normalMatrix * normal);
        vPositionLocal = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      uniform float uPolarity;
      varying vec3 vNormalView;
      varying vec3 vPositionLocal;
      void main() {
        float facing = max(dot(normalize(vNormalView), vec3(0.0, 0.0, 1.0)), 0.0);
        float limb = pow(1.0 - facing, 1.35);
        float granulation = sin(vPositionLocal.x * 38.0 + sin(vPositionLocal.y * 31.0))
          * sin(vPositionLocal.z * 42.0);
        vec3 warm = vec3(1.0, 0.48, 0.20);
        vec3 core = vec3(1.0, 0.82, 0.58);
        vec3 pale = vec3(1.0, 0.95, 0.82);
        vec3 color = mix(warm, core, smoothstep(0.06, 0.84, facing));
        color = mix(color, pale, smoothstep(0.78, 0.99, facing) * 0.28);
        color *= 0.94 + 0.025 * granulation;
        color = mix(color, vec3(0.91, 0.64, 0.40), uPolarity * 0.14);
        float alpha = (0.54 + 0.32 * facing) * (1.0 - 0.16 * limb) * uOpacity;
        gl_FragColor = vec4(color, alpha);
      }
    `,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const source = new THREE.Mesh(
    new THREE.SphereGeometry(1, 64, 48),
    sourceMaterial,
  );
  source.visible = false;
  source.frustumCulled = false;
  source.renderOrder = 2;
  scene.add(source);

  // Soft corona around the photosphere. It remains restrained and local;
  // there is deliberately no global bloom pass.
  const haloMaterial = new THREE.MeshBasicMaterial({
    map: glowTexture,
    color: 0xffd7ad,
    transparent: true,
    opacity: 0.12,
    depthTest: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), haloMaterial);
  halo.visible = false;
  halo.frustumCulled = false;
  halo.renderOrder = 1;
  scene.add(halo);

  const ghosts = [
    { axis: 0.32, size: 0.044, opacity: 0.075, tint: 0xe9e0cf, rotation: 0.12 },
    { axis: 0.7, size: 0.068, opacity: 0.045, tint: 0xc5d7d2, rotation: -0.18 },
    { axis: 1.08, size: 0.036, opacity: 0.055, tint: 0xf1d4b0, rotation: 0.22 },
  ] as const;

  const ghostSprites = ghosts.map((ghost) => {
    const material = new THREE.SpriteMaterial({
      map: ghostTexture,
      color: ghost.tint,
      transparent: true,
      opacity: ghost.opacity,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
    const sprite = new THREE.Sprite(material);
    sprite.material.rotation = ghost.rotation;
    sprite.visible = false;
    sprite.frustumCulled = false;
    scene.add(sprite);
    return sprite;
  });

  const streakMaterial = new THREE.MeshBasicMaterial({
    map: streakTexture,
    color: 0xffe6c8,
    transparent: true,
    opacity: 0.055,
    depthTest: false,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    side: THREE.DoubleSide,
  });
  const streak = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), streakMaterial);
  streak.visible = false;
  streak.frustumCulled = false;
  scene.add(streak);

  const godRays = new GodRaysEffect(camera, source, {
    samples: isMobile ? 20 : 36,
    density: 0.94,
    decay: 0.97,
    weight: 0.022,
    exposure: 0.035,
    clampMax: 0.2,
    resolutionScale: isMobile ? 0.28 : 0.36,
    blur: true,
    kernelSize: KernelSize.MEDIUM,
  });
  const godRaysPass = new EffectPass(camera, godRays);

  const supportsHalfFloat =
    renderer.capabilities.isWebGL2 &&
    renderer.extensions.has("EXT_color_buffer_float");
  const composer = new EffectComposer(renderer, {
    depthBuffer: true,
    stencilBuffer: false,
    multisampling: isMobile ? 0 : 2,
    frameBufferType: supportsHalfFloat
      ? THREE.HalfFloatType
      : THREE.UnsignedByteType,
  });
  composer.addPass(new RenderPass(scene, camera));
  composer.addPass(godRaysPass);

  const sourceNdc = new THREE.Vector2();

  const update = ({
    active,
    fold,
    polarity,
    camera: activeCamera,
    width,
    height,
  }: SolarOpticsUpdate) => {
    godRaysPass.enabled = active;

    source.visible = active;
    halo.visible = active;
    streak.visible = active;
    ghostSprites.forEach((sprite) => {
      sprite.visible = active;
    });

    if (!active) return;

    // Resolve the actual hero wordmark bounds every frame so the source follows
    // its responsive layout, entrance and scroll-linked position.
    activeCamera.updateMatrixWorld(true);
    const wordmark = document.querySelector("[data-galfold-final-panel]") ?? document.querySelector<HTMLElement>("[data-galfold-wordmark]");
    const wordmarkRect = wordmark?.getBoundingClientRect();
    const hasWordmarkRect = !!wordmarkRect && wordmarkRect.width > 0 && wordmarkRect.height > 0;

    // The final 2.5% of the mark is the outer bowl of the D. Place the centre
    // slightly inside that contour: the right-hand portion of the photosphere
    // then emerges beyond the glyph while the SVG itself hides the rear portion.
    const anchorX = hasWordmarkRect
      ? wordmarkRect!.left + wordmarkRect!.width * 0.982
      : width * 0.88;
    const anchorY = hasWordmarkRect
      ? wordmarkRect!.top + wordmarkRect!.height * 0.5
      : height * 0.5;
    sourceNdc.set(
      (anchorX / Math.max(1, width)) * 2 - 1,
      1 - (anchorY / Math.max(1, height)) * 2,
    );

    const sourcePoint = ndcPoint(
      activeCamera,
      sourceNdc.x,
      sourceNdc.y,
      SOURCE_DEPTH,
    );
    const haloPoint = ndcPoint(
      activeCamera,
      sourceNdc.x,
      sourceNdc.y,
      HALO_DEPTH,
    );
    const sourceRadiusNdc = hasWordmarkRect
      ? Math.max(0.042, Math.min(0.072, (wordmarkRect!.height / Math.max(1, height)) * 0.34))
      : 0.052;
    const sourceRadius = worldRadiusFromNdc(
      activeCamera,
      sourceNdc.x,
      sourceNdc.y,
      SOURCE_DEPTH,
      sourceRadiusNdc,
    );

    source.position.copy(sourcePoint);
    source.quaternion.copy(activeCamera.quaternion);
    source.scale.setScalar(sourceRadius);

    halo.position.copy(haloPoint);
    halo.quaternion.copy(activeCamera.quaternion);
    halo.scale.set(sourceRadius * 3.8, sourceRadius * 3.8, 1);

    const ghostOpacityScale = (0.56 + fold * 0.44) * (polarity > 0.5 ? 0.52 : 1);
    const flareAngle = Math.atan2(-sourceNdc.y, sourceNdc.x);

    streak.position.copy(haloPoint);
    streak.quaternion.copy(activeCamera.quaternion);
    streak.rotateZ(flareAngle);
    streak.scale.set(sourceRadius * 6.2, sourceRadius * 0.16, 1);
    streakMaterial.opacity = (0.065 + fold * 0.035) * (polarity > 0.5 ? 0.6 : 1);

    ghosts.forEach((ghost, index) => {
      const sprite = ghostSprites[index];
      const ghostX = sourceNdc.x * (1 - ghost.axis);
      const ghostY = sourceNdc.y * (1 - ghost.axis);
      const ghostPoint = ndcPoint(activeCamera, ghostX, ghostY, SOURCE_DEPTH);
      const ghostWorldSize = worldRadiusFromNdc(
        activeCamera,
        ghostX,
        ghostY,
        SOURCE_DEPTH,
        ghost.size * 2,
      );
      sprite.position.copy(ghostPoint);
      sprite.scale.set(ghostWorldSize * 2, ghostWorldSize * 2, 1);
      sprite.material.opacity = ghost.opacity * ghostOpacityScale;
    });

    sourceMaterial.uniforms.uOpacity.value = 0.74 + fold * 0.1;
    sourceMaterial.uniforms.uPolarity.value = polarity;
    haloMaterial.opacity = (0.105 + fold * 0.035) * (polarity > 0.5 ? 0.72 : 1);
    godRays.godRaysMaterial.exposure = 0.024 + fold * 0.014;
    godRays.godRaysMaterial.weight = 0.014 + fold * 0.009;
  };

  return {
    setSize(width: number, height: number) {
      composer.setSize(width, height);
    },
    update,
    render(deltaTime: number) {
      composer.render(deltaTime);
    },
    dispose() {
      composer.dispose();
      scene.remove(source, halo, streak, ...ghostSprites);
      source.geometry.dispose();
      sourceMaterial.dispose();
      halo.geometry.dispose();
      haloMaterial.dispose();
      streak.geometry.dispose();
      streakMaterial.dispose();
      ghostSprites.forEach((sprite) => sprite.material.dispose());
      glowTexture.dispose();
      ghostTexture.dispose();
      streakTexture.dispose();
    },
  };
}
