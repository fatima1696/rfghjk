import * as THREE from 'three';
import { toonMat, addOutline } from './toon.js';
import {
  makeDarkWoodTexture,
  makeStudyWallTexture,
  makeMoodyWallArtTexture,
  makeBookSpineTexture,
  makeBrainSulciTexture,
  makeLinedPaperTexture,
  makeQwertyTexture,
} from './textures.js';

/**
 * Hand-held fountain pen / stylus designed to parent directly into character.armR.handSlot!
 */
export function buildHandPen() {
  const g = new THREE.Group();
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.008, 0.16, 10), toonMat(0x20252e));
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.010, 0.014, 10), toonMat(0xd4a44a));
  band.position.y = -0.04;
  const nib = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.030, 8), toonMat(0xe5c16c));
  nib.rotation.x = Math.PI;
  nib.position.y = -0.095;
  g.add(barrel, band, nib);
  addOutline(g, 0.005);
  return g;
}

/**
 * SET 1: Moody Dark-Amber Study Room (#16120f) with green/brass banker's lamp,
 * volumetric warm light cone, floating dust motes, bookshelf, framed mountain art,
 * dark wood desk, notebook, laptop, ticking clock, nerve paths & finale golden rays.
 */
export function buildStudyRoomSet() {
  const group = new THREE.Group();

  const woodTex = makeDarkWoodTexture(2, 2, 4101);
  const wallTex = makeStudyWallTexture();

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(9.0, 8.0),
    toonMat(0x281e17, { map: makeDarkWoodTexture(4, 4, 4109) })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.userData.noOutline = true;
  group.add(floor);

  const wallMat = toonMat(0xffffff, { map: wallTex });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 4.4), wallMat);
  backWall.position.set(0, 2.2, -2.0);
  backWall.receiveShadow = true;
  backWall.userData.noOutline = true;
  group.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(8.0, 4.4), wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-2.9, 2.2, 0);
  leftWall.userData.noOutline = true;
  group.add(leftWall);

  // Framed moody mountain art on back wall (matching reference composition)
  const artFrame = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.06, 0.05), toonMat(0x3a281d));
  artFrame.position.set(0.32, 1.82, -1.96);
  const artFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.96),
    toonMat(0xffffff, { map: makeMoodyWallArtTexture() })
  );
  artFace.userData.noOutline = true;
  artFace.position.set(0.32, 1.82, -1.93);
  addOutline(artFrame, 0.011);
  group.add(artFrame, artFace);

  // Dark walnut bookshelf on left-back wall with printed book spines
  const shelf = new THREE.Group();
  shelf.position.set(-1.35, 0, -1.78);
  const sFrame = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.35, 0.34), toonMat(0x38261a));
  sFrame.position.y = 1.175;
  shelf.add(sFrame);
  const bookMats = [0, 1, 2, 3, 4].map((i) => toonMat(0xffffff, { map: makeBookSpineTexture(i) }));
  for (let row = 0; row < 4; row++) {
    const sy = 0.25 + row * 0.50;
    for (let b = 0; b < 9; b++) {
      const bh = 0.28 + ((b + row) % 3) * 0.04;
      const bm = new THREE.Mesh(new THREE.BoxGeometry(0.092, bh, 0.26), bookMats[(b + row) % 5]);
      bm.position.set(-0.44 + b * 0.105, sy + bh / 2, 0.06);
      shelf.add(bm);
    }
  }
  addOutline(shelf, 0.011);
  group.add(shelf);

  // Dark walnut study desk (y = 0.78)
  const desk = new THREE.Group();
  desk.position.set(0.38, 0, -0.35);
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.075, 0.88), toonMat(0xffffff, { map: woodTex }));
  deskTop.position.y = 0.78;
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  desk.add(deskTop);
  for (const lx of [-0.72, 0.72]) {
    for (const lz of [-0.36, 0.36]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.76, 0.07), toonMat(0x382519));
      leg.position.set(lx, 0.38, lz);
      desk.add(leg);
    }
  }
  addOutline(desk, 0.012);
  group.add(desk);

  // Desk chair behind researcher
  const chair = new THREE.Group();
  chair.position.set(-0.22, 0, -0.35);
  const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.46), toonMat(0x332721));
  cSeat.position.y = 0.48;
  const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 0.44), toonMat(0x332721));
  cBack.position.set(-0.22, 0.76, 0);
  const cPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.48, 8), toonMat(0x22201e));
  cPole.position.y = 0.24;
  chair.add(cSeat, cBack, cPole);
  addOutline(chair, 0.011);
  group.add(chair);

  // Glowing Green/Brass Banker's Desk Lamp + Diagonal Volumetric Warm Light Cone + Floating Dust Motes!
  const lamp = new THREE.Group();
  lamp.position.set(0.86, 0.82, -0.52);
  const brassMat = toonMat(0xd9ae52, { emissive: 0x443008, emissiveIntensity: 0.25 });
  const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.12, 0.04, 14), brassMat);
  const lStem = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.024, 0.38, 10), brassMat);
  lStem.position.y = 0.20;
  const lShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.145, 0.25, 14, 1, false, 0, Math.PI),
    toonMat(0x246b48, { emissive: 0x164a30, emissiveIntensity: 0.55 })
  );
  lShade.rotation.z = Math.PI / 2;
  lShade.rotation.y = Math.PI / 2;
  lShade.position.set(-0.04, 0.39, 0.02);

  // Warm diagonal light cone under green shade
  const coneMat = new THREE.MeshBasicMaterial({
    color: 0xffd584,
    transparent: true,
    opacity: 0.11,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.75, 1.45, 22, 1, true), coneMat);
  cone.userData.noOutline = true;
  cone.position.set(-0.34, -0.18, 0.16);
  cone.rotation.z = -0.45;
  lamp.add(lBase, lStem, lShade, cone);
  addOutline(lamp, 0.010);
  group.add(lamp);

  // 36 Floating golden dust motes drifting inside the warm lamp cone
  const dustGroup = new THREE.Group();
  const dustMat = new THREE.MeshBasicMaterial({ color: 0xffe4a0, transparent: true, opacity: 0.55 });
  const dustMotes = [];
  for (let i = 0; i < 36; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 6), dustMat);
    m.userData.noOutline = true;
    m.userData.seed = i * 1.73;
    dustGroup.add(m);
    dustMotes.push(m);
  }
  group.add(dustGroup);

  // Open Lined Cream Notebook on desk
  const notebook = new THREE.Group();
  notebook.position.set(0.26, 0.822, -0.35);
  const nbCover = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.018, 0.34), toonMat(0x2c2420));
  const nbPage = new THREE.Mesh(
    new THREE.PlaneGeometry(0.38, 0.30),
    new THREE.MeshBasicMaterial({ map: makeLinedPaperTexture('lines') })
  );
  nbPage.rotation.x = -Math.PI / 2;
  nbPage.position.y = 0.011;
  nbPage.userData.noOutline = true;
  notebook.add(nbCover, nbPage);
  addOutline(nbCover, 0.008);
  group.add(notebook);

  // Sleek Dark Laptop (toggled on during typing cuts)
  const laptop = new THREE.Group();
  laptop.position.set(0.34, 0.822, -0.35);
  laptop.rotation.y = -Math.PI / 2;
  const lapBase = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.018, 0.26), toonMat(0x2d323b));
  const lapKb = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, 0.16),
    new THREE.MeshBasicMaterial({ map: makeQwertyTexture() })
  );
  lapKb.rotation.x = -Math.PI / 2;
  lapKb.position.set(0, 0.011, 0.02);
  lapKb.userData.noOutline = true;
  const lapLid = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.016), toonMat(0x2d323b));
  lapLid.position.set(0, 0.12, -0.13);
  lapLid.rotation.x = -0.18;
  const lapScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.35, 0.21),
    new THREE.MeshBasicMaterial({ color: 0x3b4859 })
  );
  lapScreen.position.set(0, 0.12, -0.12);
  lapScreen.rotation.x = -0.18;
  lapScreen.userData.noOutline = true;
  laptop.add(lapBase, lapKb, lapLid, lapScreen);
  addOutline(laptop, 0.008);
  laptop.visible = false;
  group.add(laptop);

  // Ticking Desk Clock (55–66s)
  const deskClock = new THREE.Group();
  deskClock.position.set(0.62, 0.98, -0.05);
  deskClock.rotation.y = -0.45;
  const cRim = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 20), brassMat);
  cRim.rotation.x = Math.PI / 2;
  const cFace = new THREE.Mesh(new THREE.CircleGeometry(0.12, 20), new THREE.MeshBasicMaterial({ color: 0xf4ecd8 }));
  cFace.position.z = 0.022;
  cFace.userData.noOutline = true;
  const clockHand = new THREE.Group();
  clockHand.position.z = 0.028;
  const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.09, 0.008), toonMat(0x181412));
  hBar.position.y = 0.04;
  clockHand.add(hBar);
  deskClock.add(cRim, cFace, clockHand);
  addOutline(cRim, 0.007);
  deskClock.visible = false;
  group.add(deskClock);

  // Golden Nerve Paths connecting hand & eye to brain (12–16s)
  const nervePaths = new THREE.Group();
  const goldMat = new THREE.MeshBasicMaterial({ color: 0xffd15c, transparent: true, opacity: 0.88 });
  const handCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.24, 0.88, -0.32),
    new THREE.Vector3(0.06, 1.05, -0.28),
    new THREE.Vector3(-0.08, 1.32, -0.32),
  ]);
  const eyeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.24, 0.85, -0.35),
    new THREE.Vector3(0.16, 1.12, -0.35),
    new THREE.Vector3(0.02, 1.32, -0.35),
  ]);
  nervePaths.add(
    new THREE.Mesh(new THREE.TubeGeometry(handCurve, 20, 0.011, 6, false), goldMat),
    new THREE.Mesh(new THREE.TubeGeometry(eyeCurve, 20, 0.011, 6, false), goldMat)
  );
  nervePaths.visible = false;
  group.add(nervePaths);

  // Radiating Golden Finale Lines around brain (66–75s)
  const finaleRays = new THREE.Group();
  finaleRays.position.set(-0.08, 1.38, -0.35);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const ray = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.003, 0.42, 6), goldMat);
    ray.position.set(Math.cos(a) * 0.38, Math.sin(a) * 0.38, 0);
    ray.rotation.z = a - Math.PI / 2;
    ray.userData.noOutline = true;
    finaleRays.add(ray);
  }
  finaleRays.visible = false;
  group.add(finaleRays);

  return {
    group,
    dustMotes,
    notebook,
    laptop,
    deskClock,
    clockHand,
    nervePaths,
    finaleRays,
  };
}

/**
 * SET 2: Top-Down Split Desk Set (8–12s QWERTY vs 'a' trace, 39–55s Kids & Adults Studies)
 */
export function buildTopDownSplitSet() {
  const group = new THREE.Group();

  const deskSurface = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 4.2),
    toonMat(0xffffff, { map: makeDarkWoodTexture(2, 2, 5502) })
  );
  deskSurface.rotation.x = -Math.PI / 2;
  deskSurface.receiveShadow = true;
  deskSurface.userData.noOutline = true;
  group.add(deskSurface);

  // Center gold divider bar
  const divider = new THREE.Mesh(
    new THREE.BoxGeometry(0.024, 0.03, 3.6),
    new THREE.MeshBasicMaterial({ color: 0xffcf70 })
  );
  divider.position.y = 0.016;
  divider.userData.noOutline = true;
  group.add(divider);

  // Left side: Mechanical QWERTY keyboard (used in 8–12s & kids/adults typing side)
  const kbMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.04, 0.42),
    [
      toonMat(0x1f242d), toonMat(0x1f242d),
      new THREE.MeshBasicMaterial({ map: makeQwertyTexture() }),
      toonMat(0x1f242d), toonMat(0x1f242d), toonMat(0x1f242d),
    ]
  );
  kbMesh.position.set(-0.46, 0.025, 0);
  addOutline(kbMesh, 0.008);
  group.add(kbMesh);

  // Right side: Swappable cream paper sheets ('letterA', 'kidLetters', 'adultWords')
  const pageA = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.84),
    new THREE.MeshBasicMaterial({ map: makeLinedPaperTexture('letterA') })
  );
  pageA.rotation.x = -Math.PI / 2;
  pageA.position.set(0.46, 0.015, 0);
  pageA.userData.noOutline = true;

  const pageKids = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.84),
    new THREE.MeshBasicMaterial({ map: makeLinedPaperTexture('kidLetters') })
  );
  pageKids.rotation.x = -Math.PI / 2;
  pageKids.position.set(0.46, 0.016, 0);
  pageKids.userData.noOutline = true;
  pageKids.visible = false;

  const pageAdults = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.84),
    new THREE.MeshBasicMaterial({ map: makeLinedPaperTexture('adultWords') })
  );
  pageAdults.rotation.x = -Math.PI / 2;
  pageAdults.position.set(0.46, 0.016, 0);
  pageAdults.userData.noOutline = true;
  pageAdults.visible = false;

  group.add(pageA, pageKids, pageAdults);

  return { group, kbMesh, pageA, pageKids, pageAdults };
}

/**
 * SET 3: Hero 3D Brain Network, Mechanical Key Switch & Side-by-Side Comparison (22–39s)
 */
export function buildNeuroVisualsSet() {
  const group = new THREE.Group();

  const sulciLit = makeBrainSulciTexture(false);
  const sulciDim = makeBrainSulciTexture(true);

  // 1. Hero Full 3D Brain Network pulsing with golden theta/alpha rhythms (22–29s)
  const heroBrain = new THREE.Group();
  const bLobeL = new THREE.Mesh(new THREE.SphereGeometry(0.44, 24, 18), toonMat(0xffffff, { map: sulciLit }));
  bLobeL.scale.set(0.75, 0.92, 1.25);
  bLobeL.position.set(-0.14, 1.36, 0);
  const bLobeR = new THREE.Mesh(new THREE.SphereGeometry(0.44, 24, 18), toonMat(0xffffff, { map: sulciLit }));
  bLobeR.scale.set(0.75, 0.92, 1.25);
  bLobeR.position.set(0.14, 1.36, 0);
  heroBrain.add(bLobeL, bLobeR);

  // Orbiting glowing golden rhythm pulses across TOUCH / MOVEMENT / SIGHT
  const rhythmNodes = [];
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0xffd15c });
  const nodePositions = [
    [-0.22, 1.62, 0.25], [0.22, 1.60, 0.28], [0.0, 1.54, 0.44],
    [-0.32, 1.34, -0.22], [0.32, 1.34, -0.22], [0.0, 1.22, -0.44],
  ];
  nodePositions.forEach(([x, y, z]) => {
    const n = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), pulseMat);
    n.position.set(x, y, z);
    n.userData.noOutline = true;
    heroBrain.add(n);
    rhythmNodes.push(n);
  });
  addOutline(bLobeL, 0.015);
  addOutline(bLobeR, 0.015);
  group.add(heroBrain);

  // 2. Mechanical Keyboard Key Switch Cutaway (29–34s)
  const keySwitch = new THREE.Group();
  keySwitch.position.set(0, 1.05, 0);
  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.34, 0.68), toonMat(0x282d36));
  housing.position.y = 0.17;
  const keycapPivot = new THREE.Group();
  keycapPivot.position.y = 0.56;
  const cap = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.26, 0.62), toonMat(0x454e5e));
  const stem = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.36, 0.14), toonMat(0xffcf70));
  stem.position.y = -0.22;
  keycapPivot.add(cap, stem);
  const spring = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.28, 12, 1, true), toonMat(0xd4a44a));
  spring.position.y = 0.22;
  keySwitch.add(housing, spring, keycapPivot);
  addOutline(keySwitch, 0.012);
  keySwitch.visible = false;
  group.add(keySwitch);

  // 3. Side-by-Side Brain Comparison (dim TYPING vs glowing HANDWRITING, 34–39s)
  const compareGroup = new THREE.Group();
  const dimBrain = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 16), toonMat(0xffffff, { map: sulciDim }));
  dimBrain.scale.set(0.85, 0.88, 1.15);
  dimBrain.position.set(-0.44, 1.38, 0);

  const glowBrain = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 20, 16),
    toonMat(0xffe0a3, { map: sulciLit, emissive: 0xffaa00, emissiveIntensity: 0.42 })
  );
  glowBrain.scale.set(0.85, 0.88, 1.15);
  glowBrain.position.set(0.44, 1.38, 0);
  addOutline(dimBrain, 0.013);
  addOutline(glowBrain, 0.013);
  compareGroup.add(dimBrain, glowBrain);
  compareGroup.visible = false;
  group.add(compareGroup);

  return { group, heroBrain, rhythmNodes, keySwitch, keycapPivot, compareGroup, glowBrain };
}
