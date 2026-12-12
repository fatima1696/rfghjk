import * as THREE from 'three';
import { toonMat, addOutline } from './toon.js';
import { makeMatteFabricTexture, makeBrainSulciTexture } from './textures.js';

export function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}
export function remap(t, t0, t1) {
  if (t1 === t0) return 0;
  return clamp01((t - t0) / (t1 - t0));
}
export function lerp(a, b, u) {
  return a + (b - a) * u;
}
export function easeInOutCubic(x) {
  const u = clamp01(x);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}
export function easeOutCubic(x) {
  const u = clamp01(x);
  return 1 - Math.pow(1 - u, 3);
}
export function easeOutBack(x, overshoot = 1.70158) {
  const u = clamp01(x);
  const c3 = overshoot + 1;
  return 1 + c3 * Math.pow(u - 1, 3) + overshoot * Math.pow(u - 1, 2);
}

let sharedBrainSulci = null;

/**
 * Refined Documentary 3D Character Rig:
 * - Protagonist: Young woman researcher (dark knit sweater, dark trousers, white sneakers, sculpted dark hair with low ponytail)
 * - Exact serious documentary face: small dark dot eyes (no white eyeball rings!), ~0.12 apart,
 *   tiny understated wedge/capsule nose, thin curved dark mouth line, natural deterministic blinks.
 * - Flat-fronted pelvis/waist (no bulging hip spheres), tapered forearms/wrists, handSlot for pen/stylus.
 * - Integrated Skull X-Ray Cutaway on head profile with independently glowing TOUCH, SIGHT, MOVEMENT zones!
 */
export function createResearcher({
  sweaterHex = '#2e343e',
  trouserHex = '#1d2129',
  hairHex = 0x221b18,
  ponytail = true,
  scale = 1.0,
  eegCap = false,
} = {}) {
  if (!sharedBrainSulci) sharedBrainSulci = makeBrainSulciTexture(false);

  const skinMat = toonMat(0xe8bc9e);
  const hairMat = toonMat(hairHex);
  const sweaterMat = toonMat(0xffffff, { map: makeMatteFabricTexture(sweaterHex, 301) });
  const trouserMat = toonMat(0xffffff, { map: makeMatteFabricTexture(trouserHex, 602) });
  const sneakerMat = toonMat(0xf2efe8);
  const darkFeatureMat = toonMat(0x181412);
  const mouthMat = toonMat(0x3a231e);

  const root = new THREE.Group();
  root.scale.setScalar(scale);

  // Hips / Flat-fronted pelvis & waist (clean rounded box — ZERO bulging hip spheres!)
  const hips = new THREE.Group();
  hips.position.set(0, 0.80, 0);
  root.add(hips);

  const pelvisMesh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.18), trouserMat);
  pelvisMesh.castShadow = true;
  pelvisMesh.receiveShadow = true;
  hips.add(pelvisMesh);

  // Spine / Slimmer sculpted knit sweater torso
  const spine = new THREE.Group();
  spine.position.set(0, 0.06, 0);
  hips.add(spine);

  const torsoPts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.135, 0.02),
    new THREE.Vector2(0.145, 0.24),
    new THREE.Vector2(0.168, 0.44),
    new THREE.Vector2(0.140, 0.52),
    new THREE.Vector2(0.068, 0.55),
    new THREE.Vector2(0.0, 0.55),
  ];
  const torsoGeo = new THREE.LatheGeometry(torsoPts, 18);
  torsoGeo.scale(1.04, 1.0, 0.72); // Clean flat-fronted silhouette
  const torsoMesh = new THREE.Mesh(torsoGeo, sweaterMat);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  spine.add(torsoMesh);

  // Subtle knit sweater crew collar (castShadow = false)
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.066, 0.014, 8, 18), sweaterMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.542, 0.004);
  collar.castShadow = false;
  spine.add(collar);

  // Neck + Head Group
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.55, 0);
  spine.add(neckPivot);

  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.052, 0.09, 12), skinMat);
  neckMesh.position.y = 0.045;
  neckMesh.castShadow = false;
  neckPivot.add(neckMesh);

  const head = new THREE.Group();
  head.position.set(0, 0.22, 0);
  neckPivot.add(head);

  // Clean sculpted head (receiveShadow = false prevents any dark forehead blotches)
  const headMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.162, 0.062, 12, 20), skinMat);
  headMesh.castShadow = true;
  headMesh.receiveShadow = false;
  head.add(headMesh);

  // Subtle ears
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), skinMat);
    ear.scale.set(0.45, 0.96, 0.72);
    ear.position.set(s * 0.163, -0.008, -0.012);
    ear.castShadow = false;
    head.add(ear);
  }

  // EXACT FACE PLACEMENT:
  // 1) Small dark dot eyes (radius 0.020 — no white eyeball rings!), ~0.12 apart (x = ±0.058), slightly recessed
  const eyePivots = [];
  for (const s of [-1, 1]) {
    const ep = new THREE.Group();
    ep.position.set(s * 0.058, 0.022, 0.156);
    const dotEye = new THREE.Mesh(new THREE.SphereGeometry(0.020, 10, 10), darkFeatureMat);
    dotEye.scale.set(0.95, 1.0, 0.45);
    dotEye.castShadow = false;
    dotEye.userData.noOutline = true;
    ep.add(dotEye);
    head.add(ep);
    eyePivots.push(ep);

    // Thin subtle eyebrow just above eye-line
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.0065, 0.034, 4, 8), darkFeatureMat);
    brow.rotation.z = Math.PI / 2 + s * -0.04;
    brow.position.set(s * 0.058, 0.058, 0.158);
    brow.castShadow = false;
    brow.userData.noOutline = true;
    head.add(brow);
  }

  // 2) Tiny understated wedge/capsule nose centered directly below eye-line (never a clown ball!)
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.032, 4), toonMat(0xdca88a));
  nose.rotation.x = Math.PI * 0.18;
  nose.rotation.y = Math.PI / 4;
  nose.position.set(0, -0.014, 0.167);
  nose.castShadow = false;
  nose.userData.noOutline = true;
  head.add(nose);

  // 3) Thin curved dark mouth line below nose (closed neutral/focused by default)
  const mouthLine = new THREE.Mesh(
    new THREE.TorusGeometry(0.026, 0.0045, 6, 14, Math.PI * 0.72),
    mouthMat
  );
  mouthLine.rotation.z = Math.PI + (Math.PI - Math.PI * 0.72) / 2;
  mouthLine.position.set(0, -0.048, 0.160);
  mouthLine.castShadow = false;
  mouthLine.userData.noOutline = true;
  head.add(mouthLine);

  // Sculpted Dark Hair with Low Ponytail (or 256-sensor EEG Cap for Beat 3!)
  const hairGroup = new THREE.Group();
  head.add(hairGroup);

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.180, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.48),
    hairMat
  );
  hairCap.rotation.x = -0.22;
  hairCap.position.set(0, 0.048, -0.014);
  hairCap.castShadow = false;
  hairGroup.add(hairCap);

  // Sleek side-swept researcher bangs cleanly above forehead
  const sideSweep = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.115, 6, 10), hairMat);
  sideSweep.rotation.z = Math.PI / 2 - 0.18;
  sideSweep.position.set(0.022, 0.152, 0.112);
  sideSweep.castShadow = false;
  hairGroup.add(sideSweep);

  if (ponytail) {
    // Low sculpted ponytail tied neatly at nape of neck
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.010, 6, 12), toonMat(0x52453b));
    tie.position.set(0, -0.04, -0.172);
    tie.castShadow = false;
    const pony = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.15, 6, 12), hairMat);
    pony.position.set(0, -0.135, -0.205);
    pony.rotation.x = 0.22;
    pony.castShadow = false;
    hairGroup.add(tie, pony);
  }

  // Optional 256-sensor EEG Cap overlay (for Beat 3: 16–29s!)
  let eegCapGroup = null;
  if (eegCap) {
    eegCapGroup = new THREE.Group();
    const capMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.179, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
      toonMat(0xdce2ea)
    );
    capMesh.rotation.x = -0.24;
    capMesh.position.set(0, 0.034, -0.010);
    capMesh.castShadow = false;
    eegCapGroup.add(capMesh);

    const sensorMat = toonMat(0x283548);
    const goldSensor = toonMat(0xffcf5c, { emissive: 0xffaa00, emissiveIntensity: 0.7 });
    for (let ring = 0; ring < 3; ring++) {
      const phi = 0.28 + ring * 0.34;
      const count = 6 + ring * 4;
      for (let i = 0; i < count; i++) {
        const theta = (i / count) * Math.PI * 2;
        const r = 0.184;
        const s = new THREE.Mesh(
          new THREE.CylinderGeometry(0.011, 0.011, 0.012, 8),
          (i + ring) % 3 === 0 ? goldSensor : sensorMat
        );
        s.position.set(
          Math.sin(phi) * Math.cos(theta) * r,
          0.034 + Math.cos(phi) * r,
          -0.010 + Math.sin(phi) * Math.sin(theta) * r
        );
        s.castShadow = false;
        s.userData.noOutline = true;
        eegCapGroup.add(s);
      }
    }
    head.add(eegCapGroup);
  }

  // -------------------------------------------------------------------------
  // Translucent Skull X-Ray Cutaway Window overlaid on Camera-Facing Head Profile (-X when facing +X!)
  // Reveals textured 3D brain with independently glowing TOUCH, SIGHT, MOVEMENT zones!
  // -------------------------------------------------------------------------
  const xrayGroup = new THREE.Group();
  xrayGroup.position.set(0.0, 0.068, -0.008);
  xrayGroup.visible = false;
  head.add(xrayGroup);

  const skullRimMat = new THREE.MeshBasicMaterial({
    color: 0xf2e6d2,
    transparent: true,
    opacity: 0.92,
  });
  const skullRim = new THREE.Mesh(new THREE.TorusGeometry(0.152, 0.013, 8, 28), skullRimMat);
  skullRim.rotation.y = -Math.PI / 2;
  skullRim.position.x = -0.184;
  skullRim.userData.noOutline = true;
  xrayGroup.add(skullRim);

  const skullBacking = new THREE.Mesh(
    new THREE.CircleGeometry(0.148, 28),
    new THREE.MeshBasicMaterial({ color: 0x1c1310, transparent: true, opacity: 0.94, side: THREE.DoubleSide })
  );
  skullBacking.rotation.y = -Math.PI / 2;
  skullBacking.position.x = -0.180;
  skullBacking.userData.noOutline = true;
  xrayGroup.add(skullBacking);

  // Textured 3D Brain nestled cleanly inside skull profile cutaway
  const brainMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.122, 18, 14),
    new THREE.MeshBasicMaterial({ map: sharedBrainSulci })
  );
  brainMesh.scale.set(0.28, 0.86, 1.12);
  brainMesh.position.set(-0.186, 0.006, -0.005);
  brainMesh.userData.noOutline = true;
  xrayGroup.add(brainMesh);

  // 3 Independently Glowing Golden Brain Zones: TOUCH (parietal top), MOVEMENT (frontal-mid), SIGHT (occipital back)
  function createZoneGlow(y, z, r) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0xffd15c,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
    m.scale.set(0.32, 1.0, 1.0);
    m.position.set(-0.202, y, z);
    m.userData.noOutline = true;
    xrayGroup.add(m);
    return { mesh: m, mat };
  }
  const zones = {
    touch: createZoneGlow(0.052, -0.015, 0.048),
    movement: createZoneGlow(0.046, 0.044, 0.050),
    sight: createZoneGlow(-0.025, -0.092, 0.046),
  };

  // -------------------------------------------------------------------------
  // Articulated Arms (Long dark knit sleeves + tapered forearms/wrists + handSlot)
  // -------------------------------------------------------------------------
  function buildArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.175, 0.465, 0);
    spine.add(shoulder);

    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.16, 6, 12), sweaterMat);
    upper.position.y = -0.10;
    upper.castShadow = true;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.y = -0.215;
    shoulder.add(elbow);

    // Tapered forearm down to slim wrist
    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.027, 0.20, 12), sweaterMat);
    lower.position.y = -0.10;
    lower.castShadow = true;
    elbow.add(lower);

    const wrist = new THREE.Group();
    wrist.position.y = -0.212;
    elbow.add(wrist);

    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.052, 0.030), skinMat);
    palm.position.y = -0.020;
    palm.castShadow = false;
    const fingers = new THREE.Mesh(new THREE.CapsuleGeometry(0.015, 0.026, 4, 8), skinMat);
    fingers.rotation.z = Math.PI / 2;
    fingers.position.set(0, -0.048, 0.005);
    fingers.castShadow = false;

    const handSlot = new THREE.Group();
    handSlot.position.set(0, -0.036, 0.024);
    wrist.add(palm, fingers, handSlot);

    return { shoulder, elbow, wrist, handSlot };
  }

  const armL = buildArm(-1);
  const armR = buildArm(1);

  // -------------------------------------------------------------------------
  // Articulated Legs (Clean dark trousers + white sneakers)
  // -------------------------------------------------------------------------
  function buildLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.082, -0.04, 0);
    hips.add(hip);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.24, 6, 12), trouserMat);
    thigh.position.y = -0.17;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.35;
    hip.add(knee);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.23, 6, 12), trouserMat);
    shin.position.y = -0.16;
    shin.castShadow = true;
    knee.add(shin);

    const ankle = new THREE.Group();
    ankle.position.y = -0.34;
    knee.add(ankle);

    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.098, 0.034, 0.205), sneakerMat);
    sole.position.set(0, -0.042, 0.036);
    sole.castShadow = true;
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.095, 6, 12), sneakerMat);
    upper.rotation.x = Math.PI / 2;
    upper.position.set(0, -0.008, 0.028);
    upper.castShadow = true;
    ankle.add(sole, upper);

    return { hip, knee, ankle };
  }

  const legL = buildLeg(-1);
  const legR = buildLeg(1);

  addOutline(root, 0.014);

  const rig = {
    root,
    hips,
    spine,
    neckPivot,
    head,
    eyePivots,
    armL,
    armR,
    legL,
    legR,
    xrayGroup,
    zones,
    setXray(visible, { touch = 0, movement = 0, sight = 0 } = {}) {
      xrayGroup.visible = visible;
      zones.touch.mat.opacity = clamp01(touch) * 0.78;
      zones.movement.mat.opacity = clamp01(movement) * 0.78;
      zones.sight.mat.opacity = clamp01(sight) * 0.78;
    },
  };

  resetRig(rig);
  return rig;
}

export function resetRig(c) {
  c.root.position.set(0, 0, 0);
  c.root.rotation.set(0, 0, 0);
  c.hips.position.set(0, 0.80, 0);
  c.hips.rotation.set(0, 0, 0);
  c.spine.rotation.set(0, 0, 0);
  c.head.rotation.set(0, 0, 0);
  c.setXray(false);

  for (const arm of [c.armL, c.armR]) {
    const s = arm === c.armL ? -1 : 1;
    arm.shoulder.rotation.set(0, 0, s * -0.10);
    arm.elbow.rotation.set(-0.18, 0, 0);
    arm.wrist.rotation.set(0, 0, 0);
  }
  for (const leg of [c.legL, c.legR]) {
    leg.hip.rotation.set(0, 0, 0);
    leg.knee.rotation.set(0, 0, 0);
    leg.ankle.rotation.set(0, 0, 0);
  }
}

/**
 * Subtle continuous breathing + natural deterministic blinks in every shot.
 */
export function applyLife(c, t) {
  const b = Math.sin(t * 2.1) * 0.012;
  c.spine.rotation.x += b * 0.5;
  c.hips.position.y += b * 0.25;

  // Natural deterministic blink every 3.8s lasting 0.13s
  const blinkPhase = t % 3.8;
  const eyeScaleY = blinkPhase > 3.67 ? Math.max(0.12, Math.abs(Math.cos(((blinkPhase - 3.67) / 0.13) * Math.PI))) : 1.0;
  c.eyePivots.forEach((ep) => { ep.scale.y = eyeScaleY; });
}

export function poseSeatedWriting(c, t, writing = true) {
  c.hips.position.y = 0.52;
  c.legL.hip.rotation.x = -1.42;
  c.legL.knee.rotation.x = 1.42;
  c.legR.hip.rotation.x = -1.42;
  c.legR.knee.rotation.x = 1.42;
  c.spine.rotation.x = 0.22;
  c.head.rotation.x = 0.26;

  if (writing) {
    const strokeX = Math.sin(t * 9.5) * 0.06;
    const strokeY = Math.cos(t * 14.0) * 0.04;
    c.armR.shoulder.rotation.set(-0.92 + strokeY, -0.18 + strokeX, -0.12);
    c.armR.elbow.rotation.set(-0.82, 0, 0.16);
    c.armL.shoulder.rotation.set(-0.84, 0.22, 0.12);
    c.armL.elbow.rotation.set(-0.88, 0, -0.15);
  } else {
    // Typing motion on laptop keyboard
    const tapL = Math.sin(t * 18.0) * 0.04;
    const tapR = Math.cos(t * 18.0) * 0.04;
    c.armR.shoulder.rotation.set(-0.88 + tapR, -0.12, -0.10);
    c.armR.elbow.rotation.set(-0.84, 0, 0.12);
    c.armL.shoulder.rotation.set(-0.88 + tapL, 0.12, 0.10);
    c.armL.elbow.rotation.set(-0.84, 0, -0.12);
  }
}
