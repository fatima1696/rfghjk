import * as THREE from 'three';

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function finalizeTexture(canvas, repeatX = 1, repeatY = 1) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeatX > 1 || repeatY > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Dark walnut desk & floor wood grain CanvasTexture.
 */
export function makeDarkWoodTexture(repeatX = 2, repeatY = 2, seed = 4101) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = mulberry32(seed);

  ctx.fillStyle = '#4e3524';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 64; i++) {
    const y = (i / 64) * 512;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(26,16,10,0.42)' : 'rgba(135,96,65,0.22)';
    ctx.lineWidth = 2 + rng() * 5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    const w = (rng() - 0.5) * 18;
    ctx.bezierCurveTo(170, y + w, 340, y - w, 512, y);
    ctx.stroke();
  }
  // Subtle wood plank seam
  ctx.fillStyle = 'rgba(20,12,8,0.55)';
  ctx.fillRect(0, 128, 512, 3);
  ctx.fillRect(0, 256, 512, 3);
  ctx.fillRect(0, 384, 512, 3);

  return finalizeTexture(c, repeatX, repeatY);
}

/**
 * Moody dark study wall paneling CanvasTexture.
 */
export function makeStudyWallTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = mulberry32(2201);

  ctx.fillStyle = '#241c17';
  ctx.fillRect(0, 0, 512, 310);

  for (let i = 0; i < 800; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,220,170,0.025)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(rng() * 512, rng() * 310, 4, 4);
  }

  // Dark walnut wainscot below chair rail
  ctx.fillStyle = '#2d2119';
  ctx.fillRect(0, 310, 512, 202);
  ctx.fillStyle = '#402e22';
  ctx.fillRect(0, 304, 512, 12);

  for (let p = 0; p < 4; p++) {
    const px = p * 128 + 14;
    ctx.fillStyle = '#231912';
    ctx.fillRect(px, 326, 100, 140);
    ctx.strokeStyle = 'rgba(130,96,68,0.22)';
    ctx.lineWidth = 3;
    ctx.strokeRect(px, 326, 100, 140);
  }
  return finalizeTexture(c, 3, 1);
}

/**
 * Warm minimalist framed mountain art matching the documentary reference room.
 */
export function makeMoodyWallArtTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 320;
  const ctx = c.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, 320);
  bg.addColorStop(0, '#c8b496');
  bg.addColorStop(1, '#9c8669');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 320);

  ctx.fillStyle = '#e5d4b3';
  ctx.beginPath();
  ctx.arc(178, 86, 36, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#6c5a46';
  ctx.beginPath();
  ctx.moveTo(0, 255);
  ctx.quadraticCurveTo(85, 165, 172, 238);
  ctx.quadraticCurveTo(222, 198, 256, 228);
  ctx.lineTo(256, 320);
  ctx.lineTo(0, 320);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#493c2f';
  ctx.beginPath();
  ctx.moveTo(0, 285);
  ctx.quadraticCurveTo(130, 225, 256, 278);
  ctx.lineTo(256, 320);
  ctx.lineTo(0, 320);
  ctx.closePath();
  ctx.fill();

  return finalizeTexture(c, 1, 1);
}

/**
 * Detailed printed bookshelf spine CanvasTexture.
 */
export function makeBookSpineTexture(variant = 0) {
  const c = document.createElement('canvas');
  c.width = 96;
  c.height = 256;
  const ctx = c.getContext('2d');
  const colors = ['#59342e', '#2e4552', '#394f3c', '#544333', '#3f364d'];
  ctx.fillStyle = colors[variant % colors.length];
  ctx.fillRect(0, 0, 96, 256);

  ctx.fillStyle = '#c8a66a';
  ctx.fillRect(10, 28, 76, 5);
  ctx.fillRect(10, 42, 76, 5);
  ctx.fillRect(10, 210, 76, 5);

  ctx.fillStyle = '#dfd3be';
  ctx.fillRect(18, 72, 60, 56);
  ctx.fillStyle = '#241e1a';
  ctx.fillRect(26, 86, 44, 6);
  ctx.fillRect(30, 102, 36, 5);
  return finalizeTexture(c, 1, 1);
}

/**
 * Clean matte knit / fabric CanvasTexture (isotropic dots — zero stretched UV swirls on bent limbs).
 */
export function makeMatteFabricTexture(baseHex = '#2e343e', seed = 701) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const rng = mulberry32(seed);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.09)';
    ctx.fillRect(rng() * 256, rng() * 256, 2 + rng() * 2, 2 + rng() * 2);
  }
  return finalizeTexture(c, 2, 2);
}

/**
 * Anatomical Brain Sulci Folds CanvasTexture for the 3D brain cutaway & study comparisons.
 */
export function makeBrainSulciTexture(dim = false) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const rng = mulberry32(8080);

  ctx.fillStyle = dim ? '#695c5a' : '#d6a496';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle cortical warmth shading
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = dim ? 'rgba(40,35,36,0.2)' : 'rgba(185,118,104,0.22)';
    ctx.beginPath();
    ctx.arc(rng() * 512, rng() * 512, 24 + rng() * 44, 0, Math.PI * 2);
    ctx.fill();
  }

  // Organic winding sulci folds
  ctx.strokeStyle = dim ? '#3f3636' : '#6e453f';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (let row = 0; row < 14; row++) {
    const y0 = 24 + row * 36;
    ctx.beginPath();
    ctx.moveTo(0, y0);
    for (let x = 32; x <= 512; x += 48) {
      const dy = (rng() - 0.5) * 28;
      ctx.quadraticCurveTo(x - 24, y0 + dy, x, y0 + (rng() - 0.5) * 16);
    }
    ctx.stroke();
  }
  // Cross sulci branches
  ctx.lineWidth = 4;
  for (let i = 0; i < 28; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + (rng() - 0.5) * 45, y + 32, x + (rng() - 0.5) * 35, y + 64);
    ctx.stroke();
  }

  return finalizeTexture(c, 1, 1);
}

/**
 * Lined cream notebook paper CanvasTexture (optional glowing handwritten letter 'a' or 3-bullet notes).
 */
export function makeLinedPaperTexture(mode = 'lines') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#f5eedc';
  ctx.fillRect(0, 0, 512, 640);

  // Margin line & horizontal rule lines
  ctx.strokeStyle = 'rgba(205, 110, 100, 0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(76, 0);
  ctx.lineTo(76, 640);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(130, 155, 185, 0.35)';
  ctx.lineWidth = 2;
  for (let y = 84; y < 610; y += 44) {
    ctx.beginPath();
    ctx.moveTo(20, y);
    ctx.lineTo(492, y);
    ctx.stroke();
  }

  if (mode === 'letterA') {
    // Large glowing golden letter "a" with directional stroke arrows!
    ctx.strokeStyle = '#ffcf5c';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(240, 320, 102, 0.25, Math.PI * 1.92);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(344, 210);
    ctx.lineTo(344, 428);
    ctx.stroke();

    // Directional guide arrows
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(240, 320, 134, Math.PI * 1.15, Math.PI * 1.65);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(384, 232);
    ctx.lineTo(384, 400);
    ctx.lineTo(368, 376);
    ctx.moveTo(384, 400);
    ctx.lineTo(400, 376);
    ctx.stroke();
  } else if (mode === 'notes') {
    ctx.fillStyle = '#241e1a';
    ctx.font = 'italic bold 44px Georgia, serif';
    ctx.fillText('my notes', 96, 122);
    ctx.font = 'italic 36px Georgia, serif';
    ctx.fillText('•  the big idea', 96, 212);
    ctx.fillText('•  why it sticks', 96, 300);
    ctx.fillText('•  in my own words', 96, 388);
  } else if (mode === 'kidLetters') {
    ctx.fillStyle = '#1e242e';
    ctx.font = 'bold 124px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('d   b   p', 256, 330);
    ctx.strokeStyle = '#2ea043';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(195, 455);
    ctx.lineTo(240, 505);
    ctx.lineTo(335, 405);
    ctx.stroke();
  } else if (mode === 'adultWords') {
    ctx.fillStyle = '#1e242e';
    ctx.font = 'bold 34px Georgia, serif';
    const words = ['✓  MEMORY', '✓  NETWORK', '✓  RHYTHM', '✓  MOVEMENT', '✓  TOUCH', '✓  INSIGHT'];
    words.forEach((w, i) => {
      ctx.fillStyle = 'rgba(255, 207, 92, 0.38)';
      ctx.fillRect(88, 92 + i * 74, 340, 44);
      ctx.fillStyle = '#1f252e';
      ctx.fillText(w, 102, 124 + i * 74);
    });
  } else {
    // Subtle handwritten script lines
    ctx.strokeStyle = 'rgba(42, 34, 28, 0.65)';
    ctx.lineWidth = 4;
    for (let r = 0; r < 6; r++) {
      const y = 120 + r * 44;
      ctx.beginPath();
      ctx.moveTo(96, y);
      for (let x = 116; x < 390 - (r % 2) * 65; x += 24) {
        ctx.quadraticCurveTo(x - 10, y - 9, x, y);
      }
      ctx.stroke();
    }
  }

  return finalizeTexture(c, 1, 1);
}

/**
 * Clean QWERTY mechanical keyboard top CanvasTexture.
 */
export function makeQwertyTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#1c1f26';
  ctx.fillRect(0, 0, 512, 256);

  const rows = [
    'QWERTYUIOP',
    'ASDFGHJKL',
    'ZXCVBNM',
  ];
  rows.forEach((row, rIdx) => {
    const y = 26 + rIdx * 62;
    const xStart = 24 + rIdx * 24;
    for (let i = 0; i < row.length; i++) {
      const x = xStart + i * 46;
      const isA = row[i] === 'A';
      ctx.fillStyle = isA ? '#4a5568' : '#2d333f';
      ctx.fillRect(x, y, 40, 50);
      ctx.strokeStyle = isA ? '#ffcf70' : '#4a5568';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 40, 50);
      ctx.fillStyle = isA ? '#ffcf70' : '#d8dee9';
      ctx.font = 'bold 22px "Liberation Sans", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(row[i], x + 20, y + 26);
    }
  });

  // Spacebar
  ctx.fillStyle = '#2d333f';
  ctx.fillRect(130, 208, 250, 32);
  ctx.strokeStyle = '#4a5568';
  ctx.strokeRect(130, 208, 250, 32);

  return finalizeTexture(c, 1, 1);
}
