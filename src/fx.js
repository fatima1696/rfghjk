import { clamp01, remap, easeOutCubic, easeOutBack } from './character.js';

const GOLD = '#ffcf70';
const WHITE = '#ffffff';

/**
 * Exact word-for-word documentary script synced to 0.0s – 75.0s,
 * chunked into crisp 2–4 word top-third centered beats (zero overlap with heads or desk props).
 */
const SCRIPT_BEATS = [
  // 0–8s
  { s: 0.1, e: 1.5, words: ['Neuroscience', 'shows', 'that'] },
  { s: 1.5, e: 3.1, words: ['writing', 'by', 'hand'] },
  { s: 3.1, e: 4.8, words: ['wakes', 'up', 'wide', 'regions'] },
  { s: 4.8, e: 6.2, words: ['of', 'your', 'brain'] },
  { s: 6.2, e: 7.9, words: ['that', 'stay', 'mostly', 'silent'] },

  // 8–16s
  { s: 7.9, e: 9.2, words: ['when', 'you', 'type.'] },
  { s: 9.2, e: 10.6, words: ['To', 'your', 'brain,'] },
  { s: 10.6, e: 12.1, words: ['handwriting', "isn't", 'slower', 'typing.'] },
  { s: 12.1, e: 13.7, words: ["It's", 'a', 'completely', 'different'] },
  { s: 13.7, e: 15.9, words: ['process.', 'Every', 'letter'] },

  // 16–29s
  { s: 15.9, e: 17.8, words: ['you', 'draw', 'demands'] },
  { s: 17.8, e: 19.6, words: ['its', 'own', 'exact', 'movement—'] },
  { s: 19.6, e: 21.6, words: ['forcing', 'your', 'brain', 'to'] },
  { s: 21.6, e: 23.6, words: ['see', 'it,', 'feel', 'it,'] },
  { s: 23.6, e: 25.4, words: ['and', 'guide', 'it', 'all', 'at', 'once.'] },
  { s: 25.4, e: 27.3, words: ['EEG', 'studies', 'confirm'] },
  { s: 27.3, e: 29.0, words: ['it', 'links', 'one', 'network.'] },

  // 29–39s
  { s: 29.0, e: 31.0, words: ['Slow', 'theta', 'and', 'alpha'] },
  { s: 31.0, e: 33.2, words: ['rhythms', 'build', 'lasting', 'memories.'] },
  { s: 33.2, e: 35.4, words: ['On', 'a', 'keyboard,', 'every', 'letter'] },
  { s: 35.4, e: 37.2, words: ['is', 'the', 'same', 'easy', 'tap.'] },
  { s: 37.2, e: 39.0, words: ['That', 'network', 'stays', 'quiet.'] },

  // 39–55s
  { s: 39.0, e: 41.2, words: ['And', 'the', 'results', 'are', 'clear:'] },
  { s: 41.2, e: 43.8, words: ['kids', 'who', 'write', 'letters'] },
  { s: 43.8, e: 46.5, words: ['recognize', 'them', 'better,'] },
  { s: 46.5, e: 49.5, words: ['and', 'adults', 'remember', 'more', 'words'] },
  { s: 49.5, e: 52.5, words: ['from', 'handwritten', 'notes.'] },
  { s: 52.5, e: 55.0, words: ['Handwriting', 'slows', 'you', 'down'] },

  // 55–66s
  { s: 55.0, e: 57.5, words: ['just', 'enough', 'to', 'think—'] },
  { s: 57.5, e: 60.5, words: ['forcing', 'your', 'brain', 'to', 'filter'] },
  { s: 60.5, e: 63.2, words: ['what', 'matters', 'and', 'put', 'ideas'] },
  { s: 63.2, e: 66.0, words: ['into', 'your', 'own', 'words.'] },

  // 66–75s
  { s: 66.0, e: 68.2, words: ['Typing', 'is', 'great', 'for', 'speed.'] },
  { s: 68.2, e: 70.6, words: ['When', 'you', 'want', 'it', 'to', 'stick,'] },
  { s: 70.6, e: 72.6, words: ['write', 'it', 'by', 'hand.'] },
  { s: 72.6, e: 74.9, words: ['Follow', 'for', 'the', 'next', 'one.'] },
];

function drawLeaderCallout(ctx, x0, y0, x1, y1, label, align = 'left') {
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 207, 112, 0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.lineTo(align === 'left' ? x1 + 145 : x1 - 145, y1);
  ctx.stroke();

  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(x0, y0, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.font = '700 30px "Liberation Sans", Arial, sans-serif';
  ctx.fillStyle = WHITE;
  ctx.shadowColor = 'rgba(0,0,0,0.85)';
  ctx.shadowBlur = 10;
  ctx.textAlign = align;
  ctx.textBaseline = 'bottom';
  ctx.fillText(label, align === 'left' ? x1 + 6 : x1 - 6, y1 - 8);
  ctx.restore();
}

function drawEegMonitor(ctx, t) {
  ctx.save();
  const x = 110;
  const y = 1420;
  const w = 860;
  const h = 300;

  ctx.fillStyle = 'rgba(20, 16, 13, 0.88)';
  ctx.strokeStyle = 'rgba(255, 207, 112, 0.72)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = GOLD;
  ctx.font = '700 26px "Liberation Sans", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('256-SENSOR EEG  •  THETA (4–8 Hz) & ALPHA (8–12 Hz)', x + 28, y + 44);

  const drawWave = (yMid, freq, amp, col, label) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = 4;
    ctx.shadowColor = col;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const u = i / 120;
      const px = x + 135 + u * (w - 165);
      const py = yMid + Math.sin(u * freq * Math.PI * 2 - t * 4.5) * amp * (0.75 + 0.25 * Math.sin(u * 9 + t * 2));
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.font = '700 22px "Liberation Sans", Arial, sans-serif';
    ctx.fillText(label, x + 28, yMid + 7);
  };

  drawWave(y + 128, 3.5, 28, GOLD, 'THETA');
  drawWave(y + 225, 6.2, 22, '#9cd9ff', 'ALPHA');
  ctx.restore();
}

function drawNoteCardHUD(ctx, t, progress) {
  ctx.save();
  const pop = easeOutBack(clamp01(progress), 1.35);
  const cx = 540;
  const cy = 1520;
  ctx.translate(cx, cy);
  ctx.scale(pop, pop);

  const w = 720;
  const h = 360;
  ctx.fillStyle = '#f5eedc';
  ctx.strokeStyle = '#382a20';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 16);
  ctx.fill();
  ctx.stroke();

  // Spiral binding loops
  ctx.fillStyle = '#241d18';
  for (let i = -300; i <= 300; i += 60) {
    ctx.beginPath();
    ctx.arc(i, -h / 2 + 12, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Faint ruled lines
  ctx.strokeStyle = 'rgba(130, 155, 185, 0.32)';
  ctx.lineWidth = 2;
  for (let ly = -80; ly <= 120; ly += 64) {
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 24, ly);
    ctx.lineTo(w / 2 - 24, ly);
    ctx.stroke();
  }

  ctx.fillStyle = '#221c18';
  ctx.textAlign = 'left';
  ctx.font = 'italic bold 42px Georgia, serif';
  ctx.fillText('my notes', -w / 2 + 54, -95);

  const bullets = ['•  the big idea', '•  why it sticks', '•  in my own words'];
  ctx.font = 'italic 36px Georgia, serif';
  bullets.forEach((b, idx) => {
    const show = clamp01((progress - 0.15 - idx * 0.22) / 0.22);
    if (show > 0) {
      ctx.globalAlpha = show;
      ctx.fillText(b, -w / 2 + 64, -22 + idx * 66);
    }
  });
  ctx.restore();
}

function drawFollowPhoneCard(ctx, progress) {
  ctx.save();
  const pop = easeOutBack(clamp01(progress), 1.4);
  ctx.translate(540, 1520);
  ctx.scale(pop, pop);

  const w = 640;
  const h = 230;
  ctx.fillStyle = 'rgba(24, 20, 17, 0.94)';
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 34);
  ctx.fill();
  ctx.stroke();

  // Avatar circle
  ctx.fillStyle = '#2e343e';
  ctx.beginPath();
  ctx.arc(-215, 0, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = GOLD;
  ctx.font = '700 44px "Liberation Sans", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('✦', -215, 2);

  ctx.textAlign = 'left';
  ctx.fillStyle = WHITE;
  ctx.font = '700 38px "Liberation Sans", Arial, sans-serif';
  ctx.fillText('Mind & Science', -132, -24);
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.font = '500 26px "Liberation Sans", Arial, sans-serif';
  ctx.fillText('Daily psychology notes', -132, 22);

  // Follow button pill
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.roundRect(128, -32, 162, 64, 32);
  ctx.fill();
  ctx.fillStyle = '#16120f';
  ctx.textAlign = 'center';
  ctx.font = '900 30px "Liberation Sans", Arial, sans-serif';
  ctx.fillText('Follow', 209, 2);
  ctx.restore();
}

/**
 * Renders top-third documentary captions + glowing HUD callouts & graphs.
 */
export function renderDocumentaryHUD(ctx, t) {
  ctx.clearRect(0, 0, 1080, 1920);

  // 1. Top-Third Centered Crisp White Sans-Serif Captions (y = 265, zero head/prop overlap!)
  const beat = SCRIPT_BEATS.find((b) => t >= b.s && t < b.e);
  if (beat) {
    const rel = clamp01((t - beat.s) / Math.max(0.01, (beat.e - beat.s) * 0.90));
    const activeIdx = Math.min(beat.words.length - 1, Math.floor(rel * beat.words.length));

    ctx.save();
    ctx.font = '700 62px "Liberation Sans", Arial, sans-serif';
    ctx.textBaseline = 'middle';

    // Split into 1 or 2 balanced lines
    const maxW = 860;
    const spW = 22;
    const lines = [];
    let cur = [];
    let cw = 0;
    beat.words.forEach((word, idx) => {
      const w = ctx.measureText(word).width;
      if (cur.length > 0 && cw + spW + w > maxW) {
        lines.push({ items: cur, totalW: cw });
        cur = [{ word, w, idx }];
        cw = w;
      } else {
        if (cur.length > 0) cw += spW;
        cur.push({ word, w, idx });
        cw += w;
      }
    });
    if (cur.length > 0) lines.push({ items: cur, totalW: cw });

    const yCenter = 260;
    const lineH = 78;
    const y0 = yCenter - ((lines.length - 1) * lineH) / 2;

    lines.forEach((line, li) => {
      let x = 540 - line.totalW / 2;
      const y = y0 + li * lineH;
      for (const item of line.items) {
        const isCurrent = item.idx === activeIdx;
        ctx.save();
        ctx.fillStyle = isCurrent ? WHITE : 'rgba(255, 255, 255, 0.50)';
        if (isCurrent) {
          ctx.shadowColor = 'rgba(255, 207, 112, 0.55)';
          ctx.shadowBlur = 16;
        }
        ctx.fillText(item.word, x, y);
        ctx.restore();
        x += item.w + spW;
      }
    });
    ctx.restore();
  }

  // 2. Scene-Specific Documentary HUD Callouts
  // Beat 1 X-Ray Zone Labels (3.2s – 6.2s)
  if (t >= 3.2 && t < 6.2) {
    drawLeaderCallout(ctx, 490, 740, 320, 610, 'TOUCH', 'right');
    drawLeaderCallout(ctx, 560, 755, 720, 650, 'MOVEMENT', 'left');
    drawLeaderCallout(ctx, 435, 835, 290, 910, 'SIGHT', 'right');
  }

  // Beat 2 Split Labels (8.0s – 12.2s)
  if (t >= 8.0 && t < 12.2) {
    ctx.save();
    ctx.font = '700 36px "Liberation Sans", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.fillText('TYPING', 270, 480);
    ctx.fillStyle = GOLD;
    ctx.fillText('HANDWRITING', 810, 480);
    ctx.restore();
  }

  // Beat 3 EEG Wave Monitor (16.2s – 29.0s)
  if (t >= 16.2 && t < 29.0) {
    drawEegMonitor(ctx, t);
    if (t >= 22.0) {
      drawLeaderCallout(ctx, 470, 740, 310, 610, 'TOUCH', 'right');
      drawLeaderCallout(ctx, 605, 740, 750, 610, 'MOVEMENT', 'left');
      drawLeaderCallout(ctx, 430, 880, 290, 990, 'SIGHT', 'right');
    }
  }

  // Beat 4 Key Switch Diagram & Side-by-Side Comparison Labels (29.0s – 39.0s)
  if (t >= 29.0 && t < 34.0) {
    drawLeaderCallout(ctx, 540, 840, 720, 700, 'SAME EASY TAP', 'left');
  } else if (t >= 34.0 && t < 39.0) {
    ctx.save();
    ctx.font = '700 38px "Liberation Sans", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.58)';
    ctx.fillText('TYPING', 280, 1280);
    ctx.fillStyle = GOLD;
    ctx.fillText('HANDWRITING', 800, 1280);
    ctx.restore();
  }

  // Beat 5 Kids & Adults Split Study Headers (39.0s – 55.0s)
  if (t >= 39.0 && t < 55.0) {
    const isAdults = t >= 47.0;
    ctx.save();
    ctx.font = '700 34px "Liberation Sans", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.60)';
    ctx.fillText(isAdults ? 'TYPED NOTES' : 'TYPING', 270, 485);
    ctx.fillStyle = GOLD;
    ctx.fillText(isAdults ? 'HANDWRITTEN ✓' : 'HANDWRITING ✓', 810, 485);
    ctx.restore();
  }

  // Beat 6 Condensed 3-Bullet Handwritten Note Card (59.0s – 66.0s)
  if (t >= 59.0 && t < 66.0) {
    drawNoteCardHUD(ctx, t, remap(t, 59.0, 64.5));
  }

  // Beat 7 Speed Checklist (66.0s – 68.5s) & Clean Follow Phone-Card Outro (71.5s – 75.0s)
  if (t >= 66.0 && t < 68.5) {
    ctx.save();
    ctx.fillStyle = 'rgba(22, 18, 15, 0.85)';
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(220, 1490, 640, 180, 20);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = WHITE;
    ctx.font = '700 32px "Liberation Sans", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('✓  Fast capture & edits', 270, 1555);
    ctx.fillText('✓  Quick search & share', 270, 1618);
    ctx.restore();
  } else if (t >= 71.5) {
    drawFollowPhoneCard(ctx, remap(t, 71.5, 72.3));
  }
}
