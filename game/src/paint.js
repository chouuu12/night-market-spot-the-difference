// paint.js — drawing toolkit for The Night Market: sky, stalls, lanterns, people, props.
// Every scene is painted with these pieces on a 596x452 panel; no images are loaded.
export const PANEL_W = 596;
export const PANEL_H = 452;

// Deterministic little RNG so both panels (and every reload) match exactly.
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function paintSky(ctx, top, bottom, seed, moonX = 512, moonY = 62) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  const rnd = seeded(seed);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * PANEL_W, y = rnd() * 230, r = rnd() * 1.7 + 0.5;
    ctx.fillStyle = `rgba(255,246,220,${0.35 + rnd() * 0.6})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  // crescent moon with a soft halo
  const halo = ctx.createRadialGradient(moonX, moonY, 4, moonX, moonY, 74);
  halo.addColorStop(0, "rgba(255,233,168,.5)");
  halo.addColorStop(1, "rgba(255,233,168,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(moonX - 76, moonY - 76, 152, 152);
  ctx.fillStyle = "#ffe9a8";
  ctx.beginPath(); ctx.arc(moonX, moonY, 27, 0, 7); ctx.fill();
  ctx.fillStyle = top;
  ctx.beginPath(); ctx.arc(moonX + 13, moonY - 7, 23, 0, 7); ctx.fill();
}

export function paintRooftops(ctx, color, seed, baseY = 300) {
  const rnd = seeded(seed);
  ctx.fillStyle = color;
  let x = -10;
  while (x < PANEL_W + 10) {
    const w = 62 + rnd() * 78, h = 66 + rnd() * 92;
    ctx.fillRect(x, baseY - h, w, h + 160);
    ctx.beginPath(); // pitched roof
    ctx.moveTo(x - 5, baseY - h);
    ctx.lineTo(x + w / 2, baseY - h - 24 - rnd() * 16);
    ctx.lineTo(x + w + 5, baseY - h);
    ctx.closePath(); ctx.fill();
    // lit windows
    for (let wy = baseY - h + 16; wy < baseY - 14; wy += 26) {
      for (let wx = x + 10; wx < x + w - 12; wx += 24) {
        if (rnd() > 0.45) {
          ctx.fillStyle = rnd() > 0.3 ? "#ffd76a" : "#a8e6ff";
          ctx.fillRect(wx, wy, 10, 13);
          ctx.fillStyle = color;
        }
      }
    }
    x += w + 4;
  }
}

export function paintGround(ctx, y, color, cobble) {
  ctx.fillStyle = color;
  ctx.fillRect(0, y, PANEL_W, PANEL_H - y);
  ctx.strokeStyle = cobble;
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const ry = y + 14 + row * 26;
    ctx.beginPath(); ctx.moveTo(0, ry); ctx.lineTo(PANEL_W, ry); ctx.stroke();
    for (let x = (row % 2) * 34; x < PANEL_W; x += 68) {
      ctx.beginPath(); ctx.moveTo(x, ry); ctx.lineTo(x - 8, ry + 26); ctx.stroke();
    }
  }
  // warm pools of lantern light on the stones
  for (const lx of [110, 300, 490]) {
    const g = ctx.createRadialGradient(lx, y + 34, 4, lx, y + 34, 120);
    g.addColorStop(0, "rgba(255,180,58,.20)");
    g.addColorStop(1, "rgba(255,180,58,0)");
    ctx.fillStyle = g;
    ctx.fillRect(lx - 120, y - 40, 240, 150);
  }
}

// A sagging string of glowing bulbs between two points.
export function stringLights(ctx, x1, y1, x2, y2, sag, colors, seed, skipIndex = -1) {
  const rnd = seeded(seed);
  ctx.strokeStyle = "rgba(10,12,30,.85)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  ctx.stroke();
  const n = Math.max(5, Math.round(Math.hypot(x2 - x1, y2 - y1) / 44));
  for (let i = 1; i < n; i++) {
    if (i === skipIndex) continue;
    const t = i / n;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag * 2) + t * t * y2;
    const c = colors[i % colors.length];
    const glow = ctx.createRadialGradient(x, y + 9, 1, x, y + 9, 17);
    glow.addColorStop(0, c);
    glow.addColorStop(1, "rgba(255,180,58,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x, y + 9, 17, 0, 7); ctx.fill();
    ctx.fillStyle = "#2b2118";
    ctx.fillRect(x - 2, y, 4, 6);
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(x, y + 11, 6 + rnd() * 1.5, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.75)";
    ctx.beginPath(); ctx.arc(x - 2, y + 8, 2, 0, 7); ctx.fill();
  }
}

export function lantern(ctx, x, y, r, body, rib = "rgba(90,20,8,.45)") {
  const glow = ctx.createRadialGradient(x, y, 2, x, y, r * 2.1);
  glow.addColorStop(0, "rgba(255,205,110,.55)");
  glow.addColorStop(1, "rgba(255,205,110,0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y, r * 2.1, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(10,12,30,.8)";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y - r - 26); ctx.lineTo(x, y - r); ctx.stroke();
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.2, x, y, r * 1.15);
  g.addColorStop(0, "#fff3cf");
  g.addColorStop(0.45, body);
  g.addColorStop(1, body);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.86, r, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = rib;
  ctx.lineWidth = 1.6;
  for (const f of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.abs(f) * r * 0.86 + 1.5, r, 0, 0, 7);
    ctx.stroke();
  }
  ctx.fillStyle = "#5a2c10";
  ctx.fillRect(x - r * 0.34, y - r - 5, r * 0.68, 7);
  ctx.fillRect(x - r * 0.34, y + r - 2, r * 0.68, 7);
  ctx.strokeStyle = "#e4572e";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y + r + 5); ctx.lineTo(x, y + r + 20); ctx.stroke();
}

// A market stall: striped awning, counter, side poles, hanging sign.
export function stall(ctx, x, y, w, h, awningA, awningB, wood = "#6e4423") {
  ctx.fillStyle = "rgba(0,0,0,.35)";
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + h + 8, w * 0.54, 12, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#3a2a4a"; // shaded interior
  ctx.fillRect(x + 8, y + 34, w - 16, h - 34);
  const inner = ctx.createRadialGradient(x + w / 2, y + 80, 8, x + w / 2, y + 80, w * 0.62);
  inner.addColorStop(0, "rgba(255,190,90,.5)");
  inner.addColorStop(1, "rgba(255,190,90,0)");
  ctx.fillStyle = inner;
  ctx.fillRect(x + 8, y + 34, w - 16, h - 34);
  ctx.fillStyle = wood;
  ctx.fillRect(x + 4, y + 30, 9, h - 30);
  ctx.fillRect(x + w - 13, y + 30, 9, h - 30);
  // counter
  ctx.fillStyle = "#8a5a30";
  ctx.fillRect(x - 4, y + h - 52, w + 8, 14);
  ctx.fillStyle = wood;
  ctx.fillRect(x + 2, y + h - 38, w - 4, 38);
  ctx.strokeStyle = "rgba(0,0,0,.3)";
  ctx.lineWidth = 2;
  for (let px = x + 26; px < x + w - 8; px += 30) {
    ctx.beginPath(); ctx.moveTo(px, y + h - 36); ctx.lineTo(px, y + h - 2); ctx.stroke();
  }
  // striped awning with scalloped edge
  const stripes = 8, sw = (w + 26) / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 ? awningB : awningA;
    ctx.beginPath();
    ctx.moveTo(x - 13 + i * sw, y + 38);
    ctx.lineTo(x - 13 + (i + 1) * sw, y + 38);
    ctx.lineTo(x - 4 + (i + 1) * sw, y);
    ctx.lineTo(x - 4 + i * sw, y);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.arc(x - 13 + (i + 0.5) * sw, y + 38, sw / 2, 0, Math.PI);
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(0,0,0,.25)";
  ctx.strokeRect(x - 4, y, w + 8, 3);
}

export function sign(ctx, x, y, w, h, text, bg = "#fff3cf", fg = "#7a2d10") {
  ctx.strokeStyle = "rgba(10,12,30,.8)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 8, y); ctx.lineTo(x + 8, y - 12);
  ctx.moveTo(x + w - 8, y); ctx.lineTo(x + w - 8, y - 12);
  ctx.stroke();
  ctx.fillStyle = bg;
  roundRect(ctx, x, y, w, h, 7); ctx.fill();
  ctx.strokeStyle = fg; ctx.lineWidth = 2.5;
  roundRect(ctx, x + 3, y + 3, w - 6, h - 6, 5); ctx.stroke();
  ctx.fillStyle = fg;
  ctx.font = `900 ${Math.min(26, (w / text.length) * 1.55)}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, x + w / 2, y + h / 2 + 1);
}

export function crate(ctx, x, y, w, h, fill) {
  ctx.fillStyle = "#9a6a38";
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "#5f3d1a"; ctx.lineWidth = 2.5;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  ctx.beginPath();
  ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
  ctx.moveTo(x, y); ctx.lineTo(x + w, y + h);
  ctx.moveTo(x + w, y); ctx.lineTo(x, y + h);
  ctx.stroke();
  if (fill) fill(x, y, w, h);
}

// A pile of round fruit / bowls / balls sitting in a crate mouth.
export function pile(ctx, cx, cy, r, colors, rows = 3, seed = 7, swapAt = -1, swapColor = "#ffe14d") {
  const rnd = seeded(seed);
  let idx = 0;
  for (let row = 0; row < rows; row++) {
    const count = rows + 2 - row;
    for (let i = 0; i < count; i++, idx++) {
      const x = cx + (i - (count - 1) / 2) * r * 1.72 + (rnd() - 0.5) * 3;
      const y = cy - row * r * 1.45;
      ctx.fillStyle = idx === swapAt ? swapColor : colors[idx % colors.length];
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.5)";
      ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.4, r * 0.28, 0, 7); ctx.fill();
    }
  }
}

export function jar(ctx, x, y, w, h, body, lid = "#e4572e") {
  ctx.fillStyle = body;
  roundRect(ctx, x, y, w, h, w * 0.32); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.35)";
  roundRect(ctx, x + w * 0.16, y + h * 0.14, w * 0.2, h * 0.62, w * 0.1); ctx.fill();
  ctx.fillStyle = lid;
  roundRect(ctx, x + w * 0.14, y - h * 0.13, w * 0.72, h * 0.16, 4); ctx.fill();
}

export function person(ctx, x, y, s, coat, hat, skin = "#f2c49b") {
  ctx.fillStyle = "rgba(0,0,0,.35)";
  ctx.beginPath(); ctx.ellipse(x, y + 4, 26 * s, 7 * s, 0, 0, 7); ctx.fill();
  ctx.fillStyle = coat; // coat
  ctx.beginPath();
  ctx.moveTo(x - 17 * s, y);
  ctx.quadraticCurveTo(x - 15 * s, y - 62 * s, x - 9 * s, y - 78 * s);
  ctx.lineTo(x + 9 * s, y - 78 * s);
  ctx.quadraticCurveTo(x + 15 * s, y - 62 * s, x + 17 * s, y);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = coat; ctx.lineWidth = 9 * s; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x - 11 * s, y - 68 * s); ctx.lineTo(x - 24 * s, y - 34 * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 11 * s, y - 68 * s); ctx.lineTo(x + 25 * s, y - 40 * s); ctx.stroke();
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(x, y - 92 * s, 13 * s, 0, 7); ctx.fill();
  ctx.fillStyle = hat; // wide hat
  ctx.beginPath(); ctx.ellipse(x, y - 100 * s, 24 * s, 6.5 * s, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 100 * s, 13 * s, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#2b2118"; // eyes + smile
  ctx.beginPath(); ctx.arc(x - 4.5 * s, y - 92 * s, 1.7 * s, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 4.5 * s, y - 92 * s, 1.7 * s, 0, 7); ctx.fill();
  ctx.strokeStyle = "#2b2118"; ctx.lineWidth = 1.8 * s;
  ctx.beginPath(); ctx.arc(x, y - 87 * s, 5 * s, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
}

export function cat(ctx, x, y, s, fur = "#2b2b3a") {
  ctx.fillStyle = fur;
  ctx.beginPath(); ctx.ellipse(x, y - 12 * s, 17 * s, 13 * s, 0, 0, 7); ctx.fill(); // body
  ctx.beginPath(); ctx.arc(x + 15 * s, y - 26 * s, 10 * s, 0, 7); ctx.fill(); // head
  for (const dx of [-7, 6]) { // ears
    ctx.beginPath();
    ctx.moveTo(x + (15 + dx) * s, y - 33 * s);
    ctx.lineTo(x + (18 + dx) * s, y - 44 * s);
    ctx.lineTo(x + (22 + dx) * s, y - 32 * s);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = fur; ctx.lineWidth = 6 * s; ctx.lineCap = "round"; // tail up
  ctx.beginPath();
  ctx.moveTo(x - 15 * s, y - 16 * s);
  ctx.quadraticCurveTo(x - 30 * s, y - 30 * s, x - 24 * s, y - 48 * s);
  ctx.stroke();
  ctx.fillStyle = "#ffd76a"; // eyes
  ctx.beginPath(); ctx.arc(x + 12 * s, y - 27 * s, 1.8 * s, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 19 * s, y - 27 * s, 1.8 * s, 0, 7); ctx.fill();
}

export function bunting(ctx, x1, y1, x2, y2, sag, colors) {
  ctx.strokeStyle = "rgba(10,12,30,.8)"; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag * 2, x2, y2);
  ctx.stroke();
  const n = 11;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, t2 = (i + 1) / n;
    const px = (u) => (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * ((x1 + x2) / 2) + u * u * x2;
    const py = (u) => (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * (Math.max(y1, y2) + sag * 2) + u * u * y2;
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.moveTo(px(t) - 11, py(t));
    ctx.lineTo(px(t2) - 3, py(t2));
    ctx.lineTo((px(t) + px(t2)) / 2 - 7, py(t) + 30);
    ctx.closePath(); ctx.fill();
  }
}

export function star(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath(); ctx.fill();
}
