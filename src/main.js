import * as THREE from 'three';
import { setupStudyLighting } from './toon.js';
import { createResearcher } from './character.js';
import {
  buildHandPen,
  buildStudyRoomSet,
  buildTopDownSplitSet,
  buildNeuroVisualsSet,
} from './environments.js';
import { renderDocumentaryHUD } from './fx.js';
import { applyTimeline } from './timeline.js';

const WIDTH = 1080;
const HEIGHT = 1920;

const webglCanvas = document.getElementById('webgl');
const hudCanvas = document.getElementById('hud');
const hudCtx = hudCanvas.getContext('2d');

const renderer = new THREE.WebGLRenderer({
  canvas: webglCanvas,
  antialias: true,
  preserveDrawingBuffer: true,
  powerPreference: 'high-performance',
});
renderer.setSize(WIDTH, HEIGHT, false);
renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(46, WIDTH / HEIGHT, 0.1, 60);
const lights = setupStudyLighting(scene);

const sets = {
  study: buildStudyRoomSet(),
  split: buildTopDownSplitSet(),
  neuro: buildNeuroVisualsSet(),
};
Object.values(sets).forEach((s) => {
  scene.add(s.group);
  s.group.visible = false;
});

// Protagonist + secondary study participants sharing the exact same clean rig
const chars = {
  researcher: createResearcher({ sweaterHex: '#2e343e', trouserHex: '#1d2129', ponytail: true }),
  eegSubject: createResearcher({ sweaterHex: '#3f4c5e', trouserHex: '#20242c', ponytail: false, eegCap: true }),
  kidA: createResearcher({ sweaterHex: '#59443e', trouserHex: '#22262e', ponytail: false }),
  kidB: createResearcher({ sweaterHex: '#3d544b', trouserHex: '#20262c', ponytail: true }),
};
Object.values(chars).forEach((c) => scene.add(c.root));

const propDock = new THREE.Group();
scene.add(propDock);
const handPen = buildHandPen();
propDock.add(handPen);

const timelineCtx = { scene, camera, lights, sets, chars, handPen, propDock };

export function setTime(t) {
  applyTimeline(timelineCtx, t);
  renderer.render(scene, camera);
  renderDocumentaryHUD(hudCtx, Math.max(0, Math.min(75.0, Number(t) || 0)));
}

window.setTime = setTime;
setTime(0);
window.__READY__ = true;

if (new URLSearchParams(window.location.search).get('preview') === '1') {
  const t0 = performance.now();
  function loop(now) {
    setTime(((now - t0) / 1000) % 75.0);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}
