import * as THREE from 'three';
import {
  resetRig,
  applyLife,
  poseSeatedWriting,
  clamp01,
  remap,
  lerp,
  easeInOutCubic,
  easeOutCubic,
} from './character.js';

const camLook = new THREE.Vector3();

/**
 * Deterministic 75-second (2250-frame @ 30fps) documentary timeline.
 */
export function applyTimeline(ctx, rawT) {
  const t = Math.max(0, Math.min(75.0, Number(rawT) || 0));
  const { camera, lights, sets, chars, handPen, propDock } = ctx;
  const { researcher, eegSubject, kidA, kidB } = chars;

  // Reset all sets & actors cleanly
  sets.study.group.visible = false;
  sets.split.group.visible = false;
  sets.neuro.group.visible = false;

  researcher.root.visible = false;
  eegSubject.root.visible = false;
  kidA.root.visible = false;
  kidB.root.visible = false;

  if (handPen.parent !== propDock) propDock.add(handPen);
  handPen.visible = false;
  handPen.position.set(0, 0, 0);
  handPen.rotation.set(0, 0, 0);

  resetRig(researcher);
  resetRig(eegSubject);
  resetRig(kidA);
  resetRig(kidB);

  // Animate floating golden dust motes inside the banker's lamp cone deterministically
  sets.study.dustMotes.forEach((m, idx) => {
    const s = m.userData.seed;
    const x = 0.48 + Math.sin(t * 0.45 + s) * 0.34;
    const y = 0.88 + ((t * 0.06 + idx / 36) % 0.72);
    const z = -0.35 + Math.cos(t * 0.38 + s * 1.3) * 0.28;
    m.position.set(x, y, z);
  });

  // =========================================================================
  // 0–8s: Moody Study Desk Writing -> Skull X-Ray (TOUCH, SIGHT, MOVEMENT) -> Laptop Cut
  // =========================================================================
  if (t < 8.0) {
    sets.study.group.visible = true;
    sets.study.deskClock.visible = false;
    sets.study.nervePaths.visible = false;
    sets.study.finaleRays.visible = false;
    researcher.root.visible = true;

    const isLaptop = t >= 6.4;
    sets.study.notebook.visible = !isLaptop;
    sets.study.laptop.visible = isLaptop;

    researcher.root.position.set(-0.22, 0, -0.35);
    researcher.root.rotation.y = Math.PI / 2; // Side profile facing right toward desk & lamp
    poseSeatedWriting(researcher, t, !isLaptop);
    applyLife(researcher, t);

    if (!isLaptop) {
      researcher.armR.handSlot.add(handPen);
      handPen.visible = true;
      handPen.rotation.set(0.45, 0, -0.25);
    }

    // Skull X-Ray Cutaway lights up TOUCH, SIGHT, MOVEMENT progressively, dims on laptop cut!
    if (t >= 2.2) {
      const dim = isLaptop ? 0.14 : 1.0;
      researcher.setXray(true, {
        touch: remap(t, 2.5, 3.4) * dim,
        movement: remap(t, 3.0, 4.0) * dim,
        sight: remap(t, 3.5, 4.5) * dim,
      });
    }

    lights.focusOn(0.05, 1.15, -0.35);

    const zP = easeInOutCubic(remap(t, 0.0, 6.2));
    camera.fov = lerp(48, 36, zP);
    camera.updateProjectionMatrix();
    camera.position.set(lerp(0.15, -0.04, zP), lerp(1.38, 1.44, zP), lerp(2.15, 1.08, zP));
    camLook.set(lerp(0.08, -0.06, zP), lerp(1.18, 1.38, zP), -0.35);
    camera.lookAt(camLook);
  }

  // =========================================================================
  // 8–16s: Top-Down Split (QWERTY vs 'a' trace) -> Desk X-Ray with Golden Nerve Paths
  // =========================================================================
  else if (t < 16.0) {
    if (t < 12.2) {
      sets.split.group.visible = true;
      sets.split.pageA.visible = true;
      sets.split.pageKids.visible = false;
      sets.split.pageAdults.visible = false;
      lights.focusOn(0, 0.2, 0, [1.5, 5.5, 1.5]);

      // Position hand-held pen tracing glowing 'a' on the right page
      sets.split.group.add(handPen);
      handPen.visible = true;
      const a = (t - 8.0) * 2.2;
      handPen.position.set(0.46 + Math.cos(a) * 0.14, 0.12, Math.sin(a) * 0.14);
      handPen.rotation.set(0.35, 0, -0.35);

      const zP = easeInOutCubic(remap(t, 8.0, 12.2));
      camera.fov = lerp(48, 42, zP);
      camera.updateProjectionMatrix();
      camera.position.set(0, lerp(2.25, 1.88, zP), 0.18);
      camLook.set(0, 0, 0);
      camera.lookAt(camLook);
    } else {
      sets.study.group.visible = true;
      sets.study.notebook.visible = true;
      sets.study.laptop.visible = false;
      sets.study.deskClock.visible = false;
      sets.study.nervePaths.visible = true;
      sets.study.finaleRays.visible = false;
      researcher.root.visible = true;

      researcher.root.position.set(-0.22, 0, -0.35);
      researcher.root.rotation.y = Math.PI / 2;
      poseSeatedWriting(researcher, t, true);
      applyLife(researcher, t);
      researcher.armR.handSlot.add(handPen);
      handPen.visible = true;
      handPen.rotation.set(0.45, 0, -0.25);

      researcher.setXray(true, { touch: 1.0, movement: 1.0, sight: 1.0 });
      lights.focusOn(0.05, 1.15, -0.35);

      const zP = easeInOutCubic(remap(t, 12.2, 16.0));
      camera.fov = lerp(46, 38, zP);
      camera.updateProjectionMatrix();
      camera.position.set(0.06, 1.38, lerp(1.95, 1.38, zP));
      camLook.set(0.02, 1.24, -0.35);
      camera.lookAt(camLook);
    }
  }

  // =========================================================================
  // 16–29s: Side Profile of 256-Sensor EEG-Cap Subject -> Full Brain Theta/Alpha Network
  // =========================================================================
  else if (t < 29.0) {
    if (t < 22.0) {
      sets.study.group.visible = true;
      sets.study.notebook.visible = true;
      sets.study.laptop.visible = false;
      sets.study.deskClock.visible = false;
      sets.study.nervePaths.visible = false;
      sets.study.finaleRays.visible = false;

      eegSubject.root.visible = true;
      eegSubject.root.position.set(-0.22, 0, -0.35);
      eegSubject.root.rotation.y = Math.PI / 2;
      poseSeatedWriting(eegSubject, t, true);
      applyLife(eegSubject, t);
      eegSubject.armR.handSlot.add(handPen);
      handPen.visible = true;
      handPen.rotation.set(0.45, 0, -0.25);

      lights.focusOn(0.05, 1.15, -0.35);

      const zP = easeInOutCubic(remap(t, 16.0, 22.0));
      camera.fov = lerp(48, 38, zP);
      camera.updateProjectionMatrix();
      camera.position.set(lerp(0.14, 0.0, zP), lerp(1.42, 1.44, zP), lerp(1.95, 1.28, zP));
      camLook.set(0.0, lerp(1.22, 1.34, zP), -0.35);
      camera.lookAt(camLook);
    } else {
      sets.neuro.group.visible = true;
      sets.neuro.heroBrain.visible = true;
      sets.neuro.keySwitch.visible = false;
      sets.neuro.compareGroup.visible = false;
      lights.focusOn(0, 1.36, 0);

      sets.neuro.heroBrain.rotation.y = Math.sin((t - 22.0) * 0.45) * 0.42;
      sets.neuro.rhythmNodes.forEach((n, idx) => {
        n.scale.setScalar(0.75 + Math.sin(t * 6.5 + idx * 1.1) * 0.42);
      });

      const zP = easeInOutCubic(remap(t, 22.0, 29.0));
      camera.fov = lerp(48, 40, zP);
      camera.updateProjectionMatrix();
      camera.position.set(0, 1.42, lerp(2.35, 1.75, zP));
      camLook.set(0, 1.36, 0);
      camera.lookAt(camLook);
    }
  }

  // =========================================================================
  // 29–39s: Mechanical Key Switch Tap -> Side-by-Side Brain Comparison (TYPING vs HANDWRITING)
  // =========================================================================
  else if (t < 39.0) {
    sets.neuro.group.visible = true;
    sets.neuro.heroBrain.visible = false;
    lights.focusOn(0, 1.35, 0);

    if (t < 34.0) {
      sets.neuro.keySwitch.visible = true;
      sets.neuro.compareGroup.visible = false;
      const tap = Math.pow(Math.max(0, Math.sin((t - 29.0) * 5.2)), 2);
      sets.neuro.keycapPivot.position.y = lerp(0.56, 0.36, tap);

      const zP = easeInOutCubic(remap(t, 29.0, 34.0));
      camera.fov = lerp(48, 40, zP);
      camera.updateProjectionMatrix();
      camera.position.set(lerp(0.65, 0.25, zP), lerp(2.15, 1.92, zP), lerp(2.15, 1.65, zP));
      camLook.set(0, 1.35, 0);
      camera.lookAt(camLook);
    } else {
      sets.neuro.keySwitch.visible = false;
      sets.neuro.compareGroup.visible = true;
      sets.neuro.glowBrain.scale.setScalar(1.0 + Math.sin(t * 5.5) * 0.04);

      const zP = easeInOutCubic(remap(t, 34.0, 39.0));
      camera.fov = lerp(52, 46, zP);
      camera.updateProjectionMatrix();
      camera.position.set(0, 1.46, lerp(2.55, 2.15, zP));
      camLook.set(0, 1.38, 0);
      camera.lookAt(camLook);
    }
  }

  // =========================================================================
  // 39–55s: Top-Down Split Desk — Kids (d/b/p) -> Adults (Recalled Word Lists)
  // =========================================================================
  else if (t < 55.0) {
    sets.split.group.visible = true;
    const isAdults = t >= 47.0;
    sets.split.pageA.visible = false;
    sets.split.pageKids.visible = !isAdults;
    sets.split.pageAdults.visible = isAdults;
    lights.focusOn(0, 0.4, 0, [1.8, 6.2, 1.8]);

    // Position two clean-rig study participants seated at top-down split desk!
    kidA.root.visible = true;
    kidB.root.visible = true;
    const sc = isAdults ? 1.0 : 0.82;
    kidA.root.scale.setScalar(sc);
    kidB.root.scale.setScalar(sc);

    kidA.root.position.set(-0.46, -0.58, 0.52);
    kidA.root.rotation.y = Math.PI; // Facing desk typing
    poseSeatedWriting(kidA, t, false);
    applyLife(kidA, t);

    kidB.root.position.set(0.46, -0.58, 0.52);
    kidB.root.rotation.y = Math.PI; // Facing desk handwriting
    poseSeatedWriting(kidB, t, true);
    applyLife(kidB, t + 1.2);
    kidB.armR.handSlot.add(handPen);
    handPen.visible = true;
    handPen.rotation.set(0.45, 0, -0.25);

    const zP = easeInOutCubic(remap(t, 39.0, 55.0));
    camera.fov = lerp(52, 46, zP);
    camera.updateProjectionMatrix();
    camera.position.set(0, lerp(2.45, 2.08, zP), lerp(0.55, 0.35, zP));
    camLook.set(0, 0, 0.08);
    camera.lookAt(camLook);
  }

  // =========================================================================
  // 55–66s: Thinking at Desk (Ticking Clock) -> Condensed 3-Bullet Handwritten Note Card
  // =========================================================================
  else if (t < 66.0) {
    sets.study.group.visible = true;
    sets.study.notebook.visible = true;
    sets.study.laptop.visible = false;
    sets.study.deskClock.visible = true;
    sets.study.nervePaths.visible = false;
    sets.study.finaleRays.visible = false;
    researcher.root.visible = true;

    sets.study.clockHand.rotation.z = -(t - 55.0) * 0.85;

    researcher.root.position.set(-0.22, 0, -0.35);
    researcher.root.rotation.y = 0.55; // 3/4 view toward camera so serious dot-eye face reads clearly!
    poseSeatedWriting(researcher, t, true);
    researcher.head.rotation.x = 0.08;
    researcher.head.rotation.y = -0.15;
    applyLife(researcher, t);
    researcher.armR.handSlot.add(handPen);
    handPen.visible = true;
    handPen.rotation.set(0.45, 0, -0.25);

    lights.focusOn(0.05, 1.15, -0.35);

    const zP = easeInOutCubic(remap(t, 55.0, 66.0));
    camera.fov = lerp(48, 40, zP);
    camera.updateProjectionMatrix();
    camera.position.set(lerp(0.18, 0.02, zP), lerp(1.42, 1.38, zP), lerp(2.05, 1.48, zP));
    camLook.set(0.02, 1.24, -0.35);
    camera.lookAt(camLook);
  }

  // =========================================================================
  // 66–75s: Quick Laptop Speed Typing -> Final Glowing Brain Radiating Golden Lines -> Follow Outro
  // =========================================================================
  else {
    sets.study.group.visible = true;
    const isSpeedType = t < 68.4;
    sets.study.notebook.visible = !isSpeedType;
    sets.study.laptop.visible = isSpeedType;
    sets.study.deskClock.visible = false;
    sets.study.nervePaths.visible = false;
    sets.study.finaleRays.visible = !isSpeedType;
    researcher.root.visible = true;

    researcher.root.position.set(-0.22, 0, -0.35);
    researcher.root.rotation.y = Math.PI / 2;
    poseSeatedWriting(researcher, t, !isSpeedType);
    applyLife(researcher, t);

    if (!isSpeedType) {
      researcher.armR.handSlot.add(handPen);
      handPen.visible = true;
      handPen.rotation.set(0.45, 0, -0.25);
      researcher.setXray(true, { touch: 1.0, movement: 1.0, sight: 1.0 });
      sets.study.finaleRays.rotation.z = (t - 68.4) * 0.35;
    }

    lights.focusOn(0.05, 1.15, -0.35);

    const zP = easeInOutCubic(remap(t, 66.0, 75.0));
    camera.fov = lerp(48, 37, zP);
    camera.updateProjectionMatrix();
    camera.position.set(lerp(0.14, -0.02, zP), lerp(1.40, 1.42, zP), lerp(1.98, 1.18, zP));
    camLook.set(lerp(0.08, -0.06, zP), lerp(1.22, 1.36, zP), -0.35);
    camera.lookAt(camLook);
  }
}
