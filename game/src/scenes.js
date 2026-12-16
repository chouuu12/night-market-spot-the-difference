// scenes.js — the five Night Market scenes. Each paint(ctx, changed) draws the
// ORIGINAL panel when changed=false and the CHANGED panel when changed=true;
// the five `diffs` say where the changes live, so clicks and hints can find them.
import {
  PANEL_W, PANEL_H, seeded, roundRect, paintSky, paintRooftops, paintGround,
  stringLights, lantern, stall, sign, crate, pile, jar, person, cat, bunting, star,
} from "./paint.js";

const BULBS = ["#ffd76a", "#ff8a5e", "#7bf2ae", "#a8e6ff", "#ff9ecf"];

/* ---------------- Scene 1 · Lantern Lane (gentle warm-up) ---------------- */
function bowlStack(ctx, x, y, count) {
  for (let i = 0; i < count; i++) {
    const by = y - i * 13;
    ctx.fillStyle = i % 2 ? "#2ec4b6" : "#fff3cf";
    ctx.beginPath();
    ctx.moveTo(x - 26, by);
    ctx.quadraticCurveTo(x, by + 24, x + 26, by);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e4572e";
    ctx.fillRect(x - 26, by - 3, 52, 5);
  }
}
function paintLanternLane(ctx, changed) {
  paintSky(ctx, "#1b2a6b", "#46306e", 11);
  paintRooftops(ctx, "#23204d", 21, 318);
  paintGround(ctx, 362, "#3d3358", "#554a78");
  stringLights(ctx, 6, 58, 590, 44, 34, BULBS, 31, changed ? 4 : -1);
  stringLights(ctx, -6, 128, 300, 104, 26, BULBS, 32);
  stringLights(ctx, 300, 104, 602, 132, 26, BULBS, 33);
  stall(ctx, 36, 150, 238, 212, "#e4572e", "#fff3cf");
  stall(ctx, 322, 150, 238, 212, "#147d73", "#fff3cf");
  sign(ctx, 82, 198, 146, 38, "NOODLES");
  sign(ctx, 392, 198, 98, 38, "TEA");
  lantern(ctx, 52, 222, 16, "#ffb43a");
  lantern(ctx, 258, 222, 16, "#ff6b5e");
  lantern(ctx, 338, 222, 16, "#2ec4b6");
  lantern(ctx, 544, 222, 16, "#ffb43a");
  // steaming noodle pot + bowl stack on the left counter (counter top y=310)
  ctx.fillStyle = "#8d99b8";
  roundRect(ctx, 66, 272, 62, 40, 8); ctx.fill();
  ctx.fillStyle = "#5d6a8c"; ctx.fillRect(62, 264, 70, 12);
  ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 3; ctx.lineCap = "round";
  for (const sx of [82, 98, 114]) {
    ctx.beginPath();
    ctx.moveTo(sx, 256);
    ctx.quadraticCurveTo(sx - 7, 244, sx, 232);
    ctx.stroke();
  }
  bowlStack(ctx, 196, 306, changed ? 3 : 4);
  pile(ctx, 150, 300, 9, ["#ff8a5e", "#ffd76a", "#7bf2ae"], 2, 41);
  // teapot and cups on the right counter
  ctx.fillStyle = "#b565e8";
  ctx.beginPath(); ctx.ellipse(420, 292, 30, 21, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(446, 286); ctx.lineTo(472, 272); ctx.lineTo(448, 300); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#7430a8"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(392, 290, 13, Math.PI * 0.6, Math.PI * 1.55); ctx.stroke();
  ctx.fillStyle = "#7430a8"; ctx.fillRect(410, 266, 20, 8);
  for (const [cx, c] of [[486, "#ffd76a"], [516, "#7bf2ae"], [546, "#ff9ecf"]]) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(cx - 12, 296); ctx.lineTo(cx + 12, 296); ctx.lineTo(cx + 8, 312); ctx.lineTo(cx - 8, 312);
    ctx.closePath(); ctx.fill();
  }
  jar(ctx, 352, 278, 26, 34, "#e4572e");
  jar(ctx, 384, 284, 22, 28, "#2ec4b6", "#ffd76a");
  // the great lantern over the lane — red, unless somebody swapped it
  lantern(ctx, 298, 118, 34, changed ? "#2ec4b6" : "#ff5347");
  person(ctx, 452, 438, 1, "#6a3fa0", changed ? "#ff9ecf" : "#ffd76a");
  person(ctx, 128, 440, 0.92, "#1f7a8c", "#ff8a5e");
  if (!changed) cat(ctx, 282, 434, 1.05);
  crate(ctx, 196, 398, 58, 44, () => pile(ctx, 225, 398, 11, ["#ffb43a", "#ff8a5e"], 2, 43));
}

/* ---------------- Scene 2 · Spice Row (colour swaps) ---------------- */
function sack(ctx, x, y, mound, stripe) {
  ctx.fillStyle = "#c9a06a";
  ctx.beginPath();
  ctx.moveTo(x - 42, y);
  ctx.quadraticCurveTo(x - 46, y - 52, x - 30, y - 62);
  ctx.lineTo(x + 30, y - 62);
  ctx.quadraticCurveTo(x + 46, y - 52, x + 42, y);
  ctx.closePath(); ctx.fill();
  if (stripe) { ctx.fillStyle = "#a83a2a"; ctx.fillRect(x - 40, y - 26, 80, 10); }
  ctx.fillStyle = mound; // heaped spice
  ctx.beginPath();
  ctx.moveTo(x - 32, y - 60);
  ctx.quadraticCurveTo(x, y - 102, x + 32, y - 60);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.35)";
  ctx.beginPath(); ctx.ellipse(x - 9, y - 76, 11, 6, -0.5, 0, 7); ctx.fill();
}
function pepperString(ctx, x, y, count) {
  ctx.strokeStyle = "rgba(10,12,30,.8)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y - 16); ctx.lineTo(x, y + count * 21); ctx.stroke();
  for (let i = 0; i < count; i++) {
    const py = y + i * 21, dir = i % 2 ? 1 : -1;
    ctx.fillStyle = i % 3 === 2 ? "#ffb43a" : "#e0342a";
    ctx.beginPath();
    ctx.moveTo(x, py);
    ctx.quadraticCurveTo(x + dir * 17, py + 6, x + dir * 9, py + 20);
    ctx.quadraticCurveTo(x + dir * 2, py + 12, x, py + 8);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#2e7d46";
    ctx.fillRect(x - 3, py - 3, 7, 5);
  }
}
function paintSpiceRow(ctx, changed) {
  paintSky(ctx, "#33184f", "#5c2a52", 12, 84, 58);
  paintRooftops(ctx, "#2c1c44", 22, 322);
  paintGround(ctx, 366, "#4a3350", "#66496e");
  bunting(ctx, -4, 66, 300, 44, 30, ["#e4572e", "#ffd76a", "#2ec4b6", "#b565e8"]);
  bunting(ctx, 300, 44, 600, 70, 30, ["#ffd76a", "#ff6b5e", "#7bf2ae", "#ffb43a"]);
  stall(ctx, 78, 138, 440, 224, "#e07b2a", "#5c2a72");
  sign(ctx, 228, 188, 140, 40, changed ? "SPICE" : "SPICES");
  // shelf of glowing jars
  ctx.fillStyle = "#6e4423"; ctx.fillRect(104, 282, 388, 9);
  const jarCols = ["#e0342a", "#ffb43a", "#2ec4b6", "#7bf2ae", "#b565e8", "#ff8a5e", "#ffd76a", "#4da3ff"];
  jarCols.forEach((c, i) => {
    const body = changed && i === 2 ? "#ff9ecf" : c;
    jar(ctx, 118 + i * 48, 240, 34, 42, body, i % 2 ? "#ffd76a" : "#e4572e");
  });
  // hanging balance scale, left of the counter
  ctx.strokeStyle = "#d9b36a"; ctx.lineWidth = 4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(140, 300); ctx.lineTo(140, 340); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(102, 306); ctx.lineTo(178, 306); ctx.stroke();
  for (const px of [102, 178]) {
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(px, 306); ctx.lineTo(px - 17, 330); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(px, 306); ctx.lineTo(px + 17, 330); ctx.stroke();
    ctx.fillStyle = "#d9b36a";
    ctx.beginPath(); ctx.arc(px, 330, 19, 0.08 * Math.PI, 0.92 * Math.PI); ctx.fill();
  }
  ctx.fillStyle = "#8d99b8"; // brass weights in the left pan
  ctx.fillRect(87, 312, 14, 17);
  if (!changed) ctx.fillRect(103, 304, 14, 25);
  pile(ctx, 178, 326, 8, ["#ffb43a", "#e07b2a"], 2, 51);
  pepperString(ctx, 492, 236, changed ? 3 : 5);
  pepperString(ctx, 528, 230, 5);
  lantern(ctx, 104, 210, 17, "#ffb43a");
  lantern(ctx, 496, 196, 15, "#ff6b5e");
  sack(ctx, 150, 446, "#f2b544", true);
  sack(ctx, 298, 450, changed ? "#8a4fd8" : "#e0342a", true);
  sack(ctx, 446, 446, "#3fae5a", true);
  person(ctx, 56, 446, 0.95, "#a83a2a", "#ffd76a");
}

/* ---------------- Scene 3 · Toy Corner (small things vanish) ---------------- */
function balloon(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.ellipse(x, y, r * 0.84, r, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.55)";
  ctx.beginPath(); ctx.ellipse(x - r * 0.32, y - r * 0.38, r * 0.2, r * 0.32, -0.4, 0, 7); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(x - 5, y + r); ctx.lineTo(x + 5, y + r); ctx.lineTo(x, y + r + 8); ctx.closePath(); ctx.fill();
}
function pinwheel(ctx, x, y, r, changed) {
  ctx.strokeStyle = "#8a5a30"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 118); ctx.stroke();
  const cols = ["#ff6b5e", "#ffd76a", "#2ec4b6", "#b565e8", "#ff9ecf", "#7bf2ae"];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.4;
    ctx.fillStyle = changed && i === 1 ? "#4da3ff" : cols[i];
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    ctx.lineTo(x + Math.cos(a + 0.62) * r * 0.62, y + Math.sin(a + 0.62) * r * 0.62);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#fff3cf";
  ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill();
  ctx.fillStyle = "#e4572e";
  ctx.beginPath(); ctx.arc(x, y, 4.5, 0, 7); ctx.fill();
}
function doll(ctx, x, y, dress, hatColor) {
  ctx.fillStyle = dress;
  ctx.beginPath();
  ctx.moveTo(x, y - 52); ctx.lineTo(x + 24, y); ctx.lineTo(x - 24, y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#fff3cf"; ctx.fillRect(x - 15, y - 22, 30, 7);
  ctx.fillStyle = "#f2c49b";
  ctx.beginPath(); ctx.arc(x, y - 64, 14, 0, 7); ctx.fill();
  ctx.fillStyle = "#5a3418"; // hair
  ctx.beginPath(); ctx.arc(x, y - 68, 14, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillRect(x - 15, y - 68, 6, 22); ctx.fillRect(x + 9, y - 68, 6, 22);
  if (hatColor) {
    ctx.fillStyle = hatColor;
    ctx.beginPath(); ctx.ellipse(x, y - 76, 19, 5.5, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y - 76, 10, Math.PI, 0); ctx.fill();
  }
  ctx.fillStyle = "#2b2118";
  ctx.beginPath(); ctx.arc(x - 5, y - 64, 1.8, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 5, y - 64, 1.8, 0, 7); ctx.fill();
}
function paintToyCorner(ctx, changed) {
  paintSky(ctx, "#123a5e", "#2a5a72", 13);
  paintRooftops(ctx, "#1c2c4e", 23, 320);
  paintGround(ctx, 364, "#2e4460", "#44607e");
  stringLights(ctx, 0, 52, 596, 66, 36, BULBS, 34);
  stall(ctx, 150, 146, 300, 216, "#b565e8", "#fff3cf");
  sign(ctx, 238, 196, 120, 40, "TOYS");
  doll(ctx, 212, 310, "#ff6b5e", "#ffd76a");
  doll(ctx, 298, 310, "#2ec4b6", changed ? null : "#ff9ecf");
  doll(ctx, 384, 310, "#ffb43a", "#4da3ff");
  pile(ctx, 168, 302, 10, ["#ff9ecf", "#7bf2ae", "#ffd76a"], 2, 61);
  pile(ctx, 430, 302, 10, ["#4da3ff", "#ff6b5e", "#b565e8"], 2, 62);
  // kite with a bow tail, top-left
  ctx.save();
  ctx.translate(104, 104); ctx.rotate(-0.32);
  ctx.fillStyle = "#ff6b5e";
  ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(34, 0); ctx.lineTo(0, 56); ctx.lineTo(-34, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffd76a";
  ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(34, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#2ec4b6";
  ctx.beginPath(); ctx.moveTo(0, 56); ctx.lineTo(-34, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = "rgba(255,246,220,.8)"; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(118, 152);
  ctx.quadraticCurveTo(84, 200, 104, 248);
  ctx.stroke();
  const bows = [[106, 176], [92, 206], [100, 238]];
  bows.forEach(([bx, by], i) => {
    if (changed && i === 1) return;
    ctx.fillStyle = ["#ff9ecf", "#7bf2ae", "#ffd76a"][i];
    ctx.beginPath();
    ctx.moveTo(bx, by); ctx.lineTo(bx - 13, by - 8); ctx.lineTo(bx - 13, by + 8);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bx, by); ctx.lineTo(bx + 13, by - 8); ctx.lineTo(bx + 13, by + 8);
    ctx.closePath(); ctx.fill();
  });
  pinwheel(ctx, 96, 316, 52, changed);
  // balloon bunch, right
  ctx.strokeStyle = "rgba(255,246,220,.75)"; ctx.lineWidth = 2;
  for (const [bx, by] of [[492, 150], [540, 128], [516, 196], [556, 186]]) {
    ctx.beginPath(); ctx.moveTo(524, 330);
    ctx.quadraticCurveTo((524 + bx) / 2, (330 + by) / 2, bx, by + 34);
    ctx.stroke();
  }
  balloon(ctx, 492, 150, 31, "#ff6b5e");
  balloon(ctx, 540, 128, 34, changed ? "#2ec4b6" : "#ffd76a");
  balloon(ctx, 516, 196, 29, "#b565e8");
  balloon(ctx, 556, 186, 27, "#ff9ecf");
  person(ctx, 524, 438, 1, "#1f7a8c", "#e4572e");
  // toy drum, front centre
  ctx.fillStyle = "#fff3cf";
  ctx.beginPath(); ctx.ellipse(298, 398, 46, 15, 0, 0, 7); ctx.fill();
  ctx.fillStyle = "#e4572e";
  ctx.fillRect(252, 398, 92, 42);
  ctx.fillStyle = changed ? "#2ec4b6" : "#ffd76a";
  for (let i = 0; i < 4; i++) {
    const dx = 262 + i * 24;
    ctx.beginPath();
    ctx.moveTo(dx, 402); ctx.lineTo(dx + 12, 419); ctx.lineTo(dx, 436); ctx.lineTo(dx - 12, 419);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = "#8a5a30"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(262, 384); ctx.lineTo(292, 402); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(336, 382); ctx.lineTo(308, 402); ctx.stroke();
  crate(ctx, 168, 398, 56, 42, () => pile(ctx, 196, 398, 10, ["#7bf2ae", "#ff9ecf"], 2, 63));
  lantern(ctx, 170, 218, 15, "#ff9ecf");
  lantern(ctx, 430, 218, 15, "#ffd76a");
}

/* ---------------- Scene 4 · Fruit Boats (on the canal) ---------------- */
function umbrella(ctx, x, y, r, changed) {
  ctx.strokeStyle = "#5f3d1a"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 128); ctx.stroke();
  const cols = ["#ff6b5e", "#fff3cf", "#ff6b5e", "#fff3cf", "#ff6b5e", "#fff3cf"];
  for (let i = 0; i < 6; i++) {
    const a1 = Math.PI + (i / 6) * Math.PI, a2 = Math.PI + ((i + 1) / 6) * Math.PI;
    ctx.fillStyle = changed && i === 2 ? "#2ec4b6" : cols[i];
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, r, a1, a2);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#ffd76a";
  ctx.beginPath(); ctx.arc(x, y - r - 4, 7, 0, 7); ctx.fill();
}
function paintFruitBoats(ctx, changed) {
  paintSky(ctx, "#16265e", "#33507e", 14, 92, 60);
  paintRooftops(ctx, "#1e2a52", 24, 300);
  stringLights(ctx, 0, 96, 596, 82, 30, BULBS, 35);
  // quay
  ctx.fillStyle = "#4a3a5e"; ctx.fillRect(0, 300, PANEL_W, 34);
  ctx.fillStyle = "#5e4a76"; ctx.fillRect(0, 300, PANEL_W, 7);
  // canal water with lantern reflections
  const water = ctx.createLinearGradient(0, 334, 0, PANEL_H);
  water.addColorStop(0, "#1d3a6e"); water.addColorStop(1, "#12244c");
  ctx.fillStyle = water; ctx.fillRect(0, 334, PANEL_W, PANEL_H - 334);
  const rnd = seeded(71);
  ctx.strokeStyle = "rgba(168,230,255,.35)"; ctx.lineWidth = 2.5; ctx.lineCap = "round";
  for (let i = 0; i < 26; i++) {
    const x = rnd() * 560 + 10, y = 348 + rnd() * 92, w = 16 + rnd() * 34;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.stroke();
  }
  const reflect = (x, color) => {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.5 - i * 0.09;
      roundRect(ctx, x - 15 + (i % 2) * 7, 356 + i * 17, 30 - i * 3, 7, 4); ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
  reflect(120, "#ffb43a");
  if (!changed) reflect(478, "#ff6b5e");
  reflect(300, "#ffd76a");
  // fruit stall on the quay, left
  stall(ctx, 30, 140, 216, 164, "#3fae5a", "#fff3cf");
  sign(ctx, 82, 180, 112, 34, "FRUIT");
  crate(ctx, 52, 258, 76, 44, () =>
    pile(ctx, 90, 258, 12, ["#ff8a3a", "#ffa53a"], 3, 72, changed ? 4 : -1, "#ffe14d"));
  crate(ctx, 142, 258, 76, 44, () => pile(ctx, 180, 258, 12, ["#e0342a", "#ff6b5e"], 3, 73));
  umbrella(ctx, 292, 196, 86, changed);
  crate(ctx, 248, 262, 84, 42, () => pile(ctx, 290, 262, 11, ["#b565e8", "#8a4fd8"], 2, 74));
  // the boat
  ctx.fillStyle = "#7a4a26";
  ctx.beginPath();
  ctx.moveTo(356, 356); ctx.lineTo(566, 356); ctx.lineTo(534, 402); ctx.lineTo(388, 402);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#9a6a38"; ctx.fillRect(350, 346, 222, 13);
  ctx.strokeStyle = "#5f3d1a"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(366, 376); ctx.lineTo(556, 376); ctx.stroke();
  crate(ctx, 392, 306, 66, 42, () => pile(ctx, 425, 306, 11, ["#ffd76a", "#ffb43a"], 2, 75));
  crate(ctx, 466, 306, 66, 42, () => pile(ctx, 499, 306, 11, ["#7bf2ae", "#3fae5a"], 2, 76));
  ctx.strokeStyle = "#5f3d1a"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(462, 348); ctx.lineTo(462, 196); ctx.stroke();
  ctx.fillStyle = changed ? "#2ec4b6" : "#e4572e"; // pennant flag
  ctx.beginPath();
  ctx.moveTo(462, 196); ctx.lineTo(512, 210); ctx.lineTo(462, 226);
  ctx.closePath(); ctx.fill();
  lantern(ctx, 462, 262, 20, "#ffd76a");
  lantern(ctx, 44, 224, 15, "#ffb43a");
  lantern(ctx, 478, 318, 14, "#ff6b5e");
  // gull on a mooring post
  ctx.fillStyle = "#5f3d1a"; ctx.fillRect(330, 372, 13, 62);
  if (!changed) {
    ctx.fillStyle = "#f4f7ff";
    ctx.beginPath(); ctx.ellipse(337, 358, 19, 12, -0.25, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(352, 348, 8.5, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffb43a";
    ctx.beginPath(); ctx.moveTo(359, 348); ctx.lineTo(372, 352); ctx.lineTo(359, 355); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#c9d4ea";
    ctx.beginPath(); ctx.ellipse(332, 356, 13, 7, -0.4, 0, 7); ctx.fill();
    ctx.fillStyle = "#2b2118";
    ctx.beginPath(); ctx.arc(354, 346, 1.8, 0, 7); ctx.fill();
  }
  person(ctx, 210, 304, 0.86, "#a83a2a", "#2ec4b6");
}

/* ---------------- Scene 5 · Rooftop Finale (hardest) ---------------- */
function firework(ctx, x, y, r, color, seed) {
  const rnd = seeded(seed);
  ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.lineCap = "round";
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + rnd() * 0.15;
    const r1 = r * (0.35 + rnd() * 0.15), r2 = r * (0.85 + rnd() * 0.25);
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1);
    ctx.lineTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2);
    ctx.stroke();
    ctx.fillStyle = "#fff3cf";
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * r2, y + Math.sin(a) * r2, 2.6, 0, 7); ctx.fill();
  }
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill();
}
function paintRooftopFinale(ctx, changed) {
  paintSky(ctx, "#101c4e", "#3a2a6e", 15, 548, 52);
  firework(ctx, 96, 84, 52, "#ff9ecf", 81);
  if (!changed) firework(ctx, 300, 62, 44, "#7bf2ae", 82);
  firework(ctx, 452, 104, 38, "#ffd76a", 83);
  // ferris wheel, centre-left
  const wx = 196, wy = 212, wr = 128;
  ctx.strokeStyle = "#46539e"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx - 66, 372); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 66, 372); ctx.stroke();
  ctx.strokeStyle = "#8fa3e8"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(wx, wy, wr, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(wx, wy, wr * 0.66, 0, 7); ctx.stroke();
  const gondolaCols = ["#ff6b5e", "#ffd76a", "#2ec4b6", "#b565e8", "#ff9ecf", "#7bf2ae", "#ffb43a", "#4da3ff"];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.39;
    const gx = wx + Math.cos(a) * wr, gy = wy + Math.sin(a) * wr;
    ctx.strokeStyle = "rgba(143,163,232,.7)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(gx, gy); ctx.stroke();
    ctx.fillStyle = changed && i === 2 ? "#e0342a" : gondolaCols[i];
    roundRect(ctx, gx - 17, gy - 2, 34, 26, 8); ctx.fill();
    ctx.fillStyle = "rgba(255,243,207,.9)";
    roundRect(ctx, gx - 11, gy + 3, 22, 11, 4); ctx.fill();
    ctx.fillStyle = "#ffd76a";
    ctx.beginPath(); ctx.arc(gx, gy - 6, 3.4, 0, 7); ctx.fill();
  }
  ctx.fillStyle = "#ffd76a";
  ctx.beginPath(); ctx.arc(wx, wy, 15, 0, 7); ctx.fill();
  star(ctx, wx, wy, 10, "#e4572e");
  // clock tower, right — the hands tell a different time
  ctx.fillStyle = "#2c2a5e"; ctx.fillRect(452, 150, 92, 222);
  ctx.fillStyle = "#3a3678"; ctx.fillRect(444, 138, 108, 16);
  ctx.fillStyle = "#e4572e";
  ctx.beginPath(); ctx.moveTo(440, 140); ctx.lineTo(498, 92); ctx.lineTo(556, 140); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#fff3cf";
  ctx.beginPath(); ctx.arc(498, 196, 34, 0, 7); ctx.fill();
  ctx.strokeStyle = "#7a2d10"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(498, 196, 34, 0, 7); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.fillStyle = "#7a2d10";
    ctx.beginPath();
    ctx.arc(498 + Math.cos(a) * 27, 196 + Math.sin(a) * 27, i % 3 ? 1.8 : 3, 0, 7);
    ctx.fill();
  }
  ctx.strokeStyle = "#2b2118"; ctx.lineCap = "round";
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(498, 196); ctx.lineTo(498 + 15, 196 - 12); ctx.stroke(); // hour ~2
  ctx.lineWidth = 4;
  const minA = changed ? -0.5 : -2.2;
  ctx.beginPath();
  ctx.moveTo(498, 196);
  ctx.lineTo(498 + Math.sin(minA) * 25, 196 - Math.cos(minA) * 25);
  ctx.stroke();
  // tower windows — one goes dark
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 2; c++) {
      const lit = !(changed && r === 1 && c === 1);
      ctx.fillStyle = lit ? "#ffd76a" : "#23204d";
      roundRect(ctx, 470 + c * 36, 252 + r * 40, 20, 26, 8); ctx.fill();
    }
  }
  paintGround(ctx, 372, "#332a52", "#4a3e70");
  // banner over the crowd
  ctx.strokeStyle = "rgba(10,12,30,.85)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(24, 322); ctx.quadraticCurveTo(298, 356, 572, 322); ctx.stroke();
  ctx.fillStyle = "#a83a2a";
  roundRect(ctx, 168, 318, 260, 46, 10); ctx.fill();
  ctx.strokeStyle = "#ffd76a"; ctx.lineWidth = 3;
  roundRect(ctx, 174, 324, 248, 34, 8); ctx.stroke();
  ctx.fillStyle = "#ffe9a8";
  ctx.font = '900 32px "Trebuchet MS", sans-serif';
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(changed ? "FINAL" : "FINALE", 298, 342);
  stringLights(ctx, 0, 292, 596, 292, 22, BULBS, 36);
  lantern(ctx, 66, 356, 19, "#ff6b5e");
  lantern(ctx, 530, 356, 19, "#2ec4b6");
  // crowd silhouettes along the bottom
  const rnd = seeded(91);
  for (let x = 6; x < PANEL_W; x += 34) {
    const hy = 436 + rnd() * 8, hr = 15 + rnd() * 5;
    ctx.fillStyle = ["#191638", "#211c46", "#141230"][Math.floor(rnd() * 3)];
    ctx.beginPath(); ctx.arc(x + rnd() * 8, hy, hr, 0, 7); ctx.fill();
    ctx.fillRect(x - hr, hy + hr * 0.5, hr * 2, 30);
  }
}

export const SCENES = [
  {
    name: "Lantern Lane", time: 90, paint: paintLanternLane,
    diffs: [
      { x: 298, y: 118, r: 44, label: "The great lantern turned teal" },
      { x: 186, y: 97, r: 30, label: "A bulb went missing" },
      { x: 196, y: 282, r: 36, label: "One bowl left the stack" },
      { x: 452, y: 336, r: 32, label: "Her hat changed colour" },
      { x: 282, y: 404, r: 40, label: "The cat slipped away" },
    ],
  },
  {
    name: "Spice Row", time: 85, paint: paintSpiceRow,
    diffs: [
      { x: 340, y: 208, r: 44, label: "The sign lost its S" },
      { x: 231, y: 261, r: 34, label: "A jar turned pink" },
      { x: 492, y: 272, r: 36, label: "Two peppers are gone" },
      { x: 102, y: 322, r: 34, label: "A brass weight vanished" },
      { x: 298, y: 386, r: 46, label: "The chilli heap turned purple" },
    ],
  },
  {
    name: "Toy Corner", time: 80, paint: paintToyCorner,
    diffs: [
      { x: 540, y: 128, r: 42, label: "A balloon changed colour" },
      { x: 92, y: 206, r: 30, label: "A kite bow blew away" },
      { x: 298, y: 238, r: 34, label: "The middle doll lost her hat" },
      { x: 104, y: 350, r: 42, label: "A pinwheel blade turned blue" },
      { x: 298, y: 419, r: 50, label: "The drum diamonds changed colour" },
    ],
  },
  {
    name: "Fruit Boats", time: 75, paint: paintFruitBoats,
    diffs: [
      { x: 292, y: 158, r: 52, label: "An umbrella stripe turned teal" },
      { x: 118, y: 240, r: 42, label: "A lemon hides among oranges" },
      { x: 487, y: 211, r: 38, label: "The boat flag changed colour" },
      { x: 337, y: 354, r: 36, label: "The gull flew off" },
      { x: 478, y: 386, r: 40, label: "A lantern reflection faded" },
    ],
  },
  {
    name: "Rooftop Finale", time: 70, paint: paintRooftopFinale,
    diffs: [
      { x: 300, y: 62, r: 52, label: "A firework never burst" },
      { x: 147, y: 338, r: 40, label: "A gondola turned red" },
      { x: 498, y: 196, r: 44, label: "The clock tells another time" },
      { x: 516, y: 305, r: 30, label: "A tower window went dark" },
      { x: 356, y: 341, r: 42, label: "The banner lost its E" },
    ],
  },
];
