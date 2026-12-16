import * as THREE from "three";
import {
  BloomEffect,
  EffectComposer,
  EffectPass,
  GodRaysEffect,
  KernelSize,
  RenderPass,
} from "postprocessing";

const SOURCE_NDC_Y = 0.38;
const SOURCE_DEPTH = 0.993;
const OCCLUDER_DEPTH = 0.986;
const RIM_DEPTH = 0.985;
const OCCLUDER_RADIUS_NDC = 0.33;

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

  const sourceMaterial = new THREE.MeshBasicMaterial({
    map: glowTexture,
    color: 0xffe5c1,
    transparent: true,
    opacity: 0.86,
    depthTest: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const source = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), sourceMaterial);
  source.visible = false;
  source.frustumCulled = false;
  scene.add(source);

  // This disc contributes depth but no color. It hides most of the solar disc,
  // leaving a narrow crescent that the GodRays pass can scatter across the scene.
  const occluderMaterial = new THREE.MeshBasicMaterial({
    colorWrite: false,
    depthTest: true,
    depthWrite: true,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const occluder = new THREE.Mesh(new THREE.CircleGeometry(1, 96), occluderMaterial);
  occluder.visible = false;
  occluder.frustumCulled = false;
  scene.add(occluder);

  const rimPoints: THREE.Vector3[] = [];
  for (let i = 0; i <= 72; i += 1) {
    const angle = -1.18 + (2.36 * i) / 72;
    rimPoints.push(new THREE.Vector3(Math.cos(angle), Math.sin(angle), 0));
  }
  const rimCurve = new THREE.CatmullRomCurve3(rimPoints);
  const rimGeometry = new THREE.TubeGeometry(rimCurve, 72, 0.005, 6, false);
  const rimMaterial = new THREE.MeshBasicMaterial({
    color: 0xffdfb5,
    transparent: true,
    opacity: 0.34,
    depthTest: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const rim = new THREE.Mesh(rimGeometry, rimMaterial);
  rim.visible = false;
  rim.frustumCulled = false;
  scene.add(rim);

  const ghosts = [
    { axis: 0.32, size: 0.052, opacity: 0.2, tint: 0xe9e0cf, rotation: 0.12 },
    { axis: 0.7, size: 0.086, opacity: 0.12, tint: 0xc5d7d2, rotation: -0.18 },
    { axis: 1.08, size: 0.042, opacity: 0.16, tint: 0xf1d4b0, rotation: 0.22 },
    { axis: 1.46, size: 0.105, opacity: 0.075, tint: 0xd4ded7, rotation: -0.1 },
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
    opacity: 0.13,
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
    samples: isMobile ? 24 : 46,
    density: 0.94,
    decay: 0.955,
    weight: 0.11,
    exposure: 0.15,
    clampMax: 0.72,
    resolutionScale: isMobile ? 0.32 : 0.46,
    blur: true,
    kernelSize: KernelSize.MEDIUM,
  });
  const godRaysPass = new EffectPass(camera, godRays);

  const bloom = new BloomEffect({
    luminanceThreshold: 0.82,
    luminanceSmoothing: 0.16,
    intensity: 0.34,
    radius: 0.72,
    levels: isMobile ? 5 : 6,
    mipmapBlur: true,
  });
  const bloomPass = new EffectPass(camera, bloom);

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
  composer.addPass(bloomPass);

  const sourceNdc = new THREE.Vector2();
  const occluderNdc = new THREE.Vector2();

  const update = ({
    active,
    fold,
    polarity,
    camera: activeCamera,
    width,
    height,
  }: SolarOpticsUpdate) => {
    godRaysPass.enabled = active;
    bloomPass.enabled = active;

    source.visible = active;
    occluder.visible = active;
    rim.visible = active;
    streak.visible = active;
    ghostSprites.forEach((sprite) => {
      sprite.visible = active;
    });

    if (!active) return;

    // Keep screen-space optics locked to the camera's current scroll/orbit pose.
    activeCamera.updateMatrixWorld(true);

    // Mirrors the responsive 88vw / 790px wordmark width in ApertureHero.
    // The light source sits just beyond the wordmark's lower-right edge.
    const sourceX = Math.min(0.88, 790 / Math.max(1, width));
    const sourceY = height < 620 ? 0.34 : SOURCE_NDC_Y;
    sourceNdc.set(sourceX, sourceY);
    occluderNdc.set(sourceX - 0.34, sourceY - 0.012);

    const sourcePoint = ndcPoint(
      activeCamera,
      sourceNdc.x,
      sourceNdc.y,
      SOURCE_DEPTH,
    );
    const occluderPoint = ndcPoint(
      activeCamera,
      occluderNdc.x,
      occluderNdc.y,
      OCCLUDER_DEPTH,
    );
    const rimPoint = ndcPoint(
      activeCamera,
      occluderNdc.x,
      occluderNdc.y,
      RIM_DEPTH,
    );

    const sourceRadius = worldRadiusFromNdc(
      activeCamera,
      sourceNdc.x,
      sourceNdc.y,
      SOURCE_DEPTH,
      0.044,
    );
    const occluderRadius = worldRadiusFromNdc(
      activeCamera,
      occluderNdc.x,
      occluderNdc.y,
      OCCLUDER_DEPTH,
      OCCLUDER_RADIUS_NDC,
    );
    const rimRadius = worldRadiusFromNdc(
      activeCamera,
      occluderNdc.x,
      occluderNdc.y,
      RIM_DEPTH,
      OCCLUDER_RADIUS_NDC,
    );

    source.position.copy(sourcePoint);
    source.quaternion.copy(activeCamera.quaternion);
    source.scale.set(sourceRadius * 2, sourceRadius * 2, 1);

    occluder.position.copy(occluderPoint);
    occluder.quaternion.copy(activeCamera.quaternion);
    occluder.scale.setScalar(occluderRadius);

    rim.position.copy(rimPoint);
    rim.quaternion.copy(activeCamera.quaternion);
    rim.scale.setScalar(rimRadius);

    const ghostOpacityScale = (0.56 + fold * 0.44) * (polarity > 0.5 ? 0.52 : 1);
    const viewHeight = sourceRadius / 0.022;
    const aspect = width / Math.max(1, height);
    const flareAngle = Math.atan2(sourceY * height, sourceX * width);

    streak.position.copy(sourcePoint);
    streak.quaternion.copy(activeCamera.quaternion);
    streak.rotateZ(flareAngle);
    streak.scale.set(viewHeight * aspect * 0.42, viewHeight * 0.012, 1);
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

    sourceMaterial.opacity = 0.76 + fold * 0.16;
    sourceMaterial.color.set(polarity > 0.5 ? 0xffd9ad : 0xffedda);
    rimMaterial.opacity = (0.22 + fold * 0.12) * (polarity > 0.5 ? 0.55 : 1);
    godRays.godRaysMaterial.exposure = 0.105 + fold * 0.055;
    godRays.godRaysMaterial.weight = 0.075 + fold * 0.045;
    bloom.intensity = 0.24 + fold * 0.12;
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
      scene.remove(source, occluder, rim, streak, ...ghostSprites);
      source.geometry.dispose();
      sourceMaterial.dispose();
      occluder.geometry.dispose();
      occluderMaterial.dispose();
      rimGeometry.dispose();
      rimMaterial.dispose();
      streak.geometry.dispose();
      streakMaterial.dispose();
      ghostSprites.forEach((sprite) => sprite.material.dispose());
      glowTexture.dispose();
      ghostTexture.dispose();
      streakTexture.dispose();
    },
  };
}
