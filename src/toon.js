import * as THREE from 'three';

let sharedToonRamp = null;

export function getToonGradientMap() {
  if (sharedToonRamp) return sharedToonRamp;
  const data = new Uint8Array([
    122, 122, 122, 255,
    196, 196, 196, 255,
    255, 255, 255, 255,
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  sharedToonRamp = tex;
  return tex;
}

const matCache = new Map();

export function toonMat(color = 0xffffff, opts = {}) {
  const canCache =
    !opts.map &&
    !opts.alphaMap &&
    !opts.transparent &&
    opts.emissive === undefined &&
    opts.side === undefined &&
    opts.depthWrite === undefined;
  const key = canCache ? `${color}` : null;
  if (key && matCache.has(key)) return matCache.get(key);

  const mat = new THREE.MeshToonMaterial({
    color,
    gradientMap: getToonGradientMap(),
    ...opts,
  });
  if (key) matCache.set(key, mat);
  return mat;
}

const outlineMatCache = new Map();

function getOutlineMaterial(thickness = 0.015, colorHex = 0x100d0b, instanced = false) {
  const key = `${thickness.toFixed(4)}_${colorHex}_${instanced ? 1 : 0}`;
  if (outlineMatCache.has(key)) return outlineMatCache.get(key);

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uThickness: { value: thickness },
      uColor: { value: new THREE.Color(colorHex) },
    },
    vertexShader: /* glsl */ `
      uniform float uThickness;
      void main() {
        vec3 n = length(normal) > 0.0001 ? normalize(normal) : vec3(0.0, 1.0, 0.0);
        vec3 extruded = position + n * uThickness;
        #ifdef USE_INSTANCING
          vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(extruded, 1.0);
        #else
          vec4 mvPosition = modelViewMatrix * vec4(extruded, 1.0);
        #endif
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      void main() {
        gl_FragColor = vec4(uColor, 1.0);
      }
    `,
    side: THREE.BackSide,
  });
  outlineMatCache.set(key, mat);
  return mat;
}

/**
 * Adds thin inverted-hull BackSide ink outlines (0.015–0.022). Never casts shadows.
 */
export function addOutline(target, thickness = 0.015, colorHex = 0x100d0b) {
  if (!target) return target;
  const toOutline = [];
  target.traverse((child) => {
    if (
      child.isMesh &&
      !child.userData.isOutline &&
      !child.userData.noOutline &&
      !child.userData.hasOutline
    ) {
      toOutline.push(child);
    }
  });

  for (const mesh of toOutline) {
    mesh.userData.hasOutline = true;
    const isInst = Boolean(mesh.isInstancedMesh);
    const mat = getOutlineMaterial(thickness, colorHex, isInst);
    const outlineMesh = isInst
      ? new THREE.InstancedMesh(mesh.geometry, mat, mesh.count)
      : new THREE.Mesh(mesh.geometry, mat);
    if (isInst) outlineMesh.instanceMatrix = mesh.instanceMatrix;
    outlineMesh.userData.isOutline = true;
    outlineMesh.castShadow = false;
    outlineMesh.receiveShadow = false;
    outlineMesh.frustumCulled = mesh.frustumCulled;
    mesh.add(outlineMesh);
  }
  return target;
}

/**
 * Moody warm-amber documentary study lighting (#16120f) with clean shadow bias
 * (shadow.bias = -0.0005, shadow.normalBias = 0.05) and subtle cool fill.
 */
export function setupStudyLighting(scene) {
  scene.background = new THREE.Color(0x16120f);

  const hemi = new THREE.HemisphereLight(0x889bb8, 0x261d17, 0.85);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffdfb0, 2.35);
  keyLight.position.set(2.8, 7.2, 3.6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 24;
  const d = 5.5;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.05;
  scene.add(keyLight);
  scene.add(keyLight.target);

  // Subtle cool fill from opposite side for documentary depth
  const coolFill = new THREE.DirectionalLight(0x9cb8d9, 0.68);
  coolFill.position.set(-4.2, 3.8, 2.8);
  scene.add(coolFill);

  // Warm rim light separating dark hair & knit sweater from #16120f study background
  const rimLight = new THREE.DirectionalLight(0xffcf78, 0.95);
  rimLight.position.set(-2.2, 4.4, -4.5);
  scene.add(rimLight);
  scene.add(rimLight.target);

  return {
    hemi,
    keyLight,
    coolFill,
    rimLight,
    focusOn(x, y, z, offset = [2.6, 6.8, 3.4]) {
      keyLight.target.position.set(x, y, z);
      keyLight.position.set(x + offset[0], y + offset[1], z + offset[2]);
      keyLight.target.updateMatrixWorld();

      rimLight.target.position.set(x, y + 1.0, z);
      rimLight.position.set(x - 2.4, y + 4.2, z - 4.0);
      rimLight.target.updateMatrixWorld();
    },
  };
}
