// game.js — The Night Market: state, input, HUD, markers, timer, progression.
// Panels are pre-painted offscreen by scenes.js; each frame blits them and
// draws found-rings, sparkles, the hint pulse and wrong-click marks on top.
import { PANEL_W, PANEL_H } from "./paint.js";
import { SCENES } from "./scenes.js";
import { playFound, playWrong, playHint, playFanfare, playTick, toggleMute } from "./sound.js";

const $ = (id) => document.getElementById(id);
const canvases = [$("panel-left"), $("panel-right")];
const ctxs = canvases.map((c) => c.getContext("2d"));

const state = {
  mode: "menu", // menu | play | pause | clear | win | timeup
  scene: 0,
  found: new Set(),
  score: 0,
  streak: 0,
  hints: 3,
  hintAt: -1,
  hintUntil: 0,
  timeLeft: SCENES[0].time,
  mistakes: 0,
  sparkles: [],
  wrongMarks: [],
  lastTickSecond: -1,
  shot: new URLSearchParams(location.search).get("shot"),
};

let painted = [null, null]; // offscreen original / changed panels

function paintScenePanels() {
  painted = [false, true].map((changed) => {
    const off = document.createElement("canvas");
    off.width = PANEL_W;
    off.height = PANEL_H;
    SCENES[state.scene].paint(off.getContext("2d"), changed);
    return off;
  });
}

function fmtTime(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
}

function refreshHud() {
  const scene = SCENES[state.scene];
  const left = scene.diffs.length - state.found.size;
  $("scene-name").textContent = `Scene ${state.scene + 1} of ${SCENES.length} · ${scene.name}`;
  $("counter-big").textContent = left;
  $("counter-label").innerHTML = left === 1 ? "difference<br>to find" : "differences<br>to find";
  $("pips").innerHTML = scene.diffs
    .map((_, i) => `<i class="${state.found.has(i) ? "found" : ""}"></i>`)
    .join("");
  $("time").textContent = fmtTime(state.timeLeft);
  $("time").classList.toggle("danger", state.mode === "play" && state.timeLeft <= 10);
  $("score").textContent = state.score.toLocaleString("en-US");
  $("streak").textContent = `×${1 + Math.min(state.streak, 4)}`;
  $("hints-left").textContent = `(${state.hints})`;
  $("btn-hint").disabled = state.mode !== "play" || state.hints <= 0;
  $("trail").innerHTML = SCENES.map((s, i) => {
    const cls = i < state.scene || state.mode === "win" ? "done" : i === state.scene ? "now" : "";
    const mark = cls === "done" ? "✓ " : "";
    return `<div class="stop ${cls}"><span class="dot"></span>${mark}${i + 1}. ${s.name}</div>`;
  }).join("");
  const bar = $("timebar");
  bar.style.width = `${Math.max(0, (state.timeLeft / scene.time) * 100)}%`;
  bar.classList.toggle("low", state.timeLeft <= 15);
}

let toastTimer = 0;
function toast(text, bad = false) {
  const el = $("toast");
  el.textContent = text;
  el.className = `show${bad ? " bad" : ""}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = ""; }, 1700);
}

function drawMarker(ctx, x, y, r, now, fresh) {
  const pop = fresh ? 1 + Math.max(0, 0.45 - (now - fresh) / 900) : 1;
  ctx.save();
  ctx.strokeStyle = "#3ddc84";
  ctx.lineWidth = 6;
  ctx.shadowColor = "rgba(0,0,0,.75)";
  ctx.shadowBlur = 5;
  ctx.beginPath(); ctx.arc(x, y, r * pop, 0, 7); ctx.stroke();
  ctx.strokeStyle = "#eafff2";
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x, y, r * pop - 5, 0, 7); ctx.stroke();
  // check badge at the top-right of the ring
  const bx = x + r * pop * 0.72, by = y - r * pop * 0.72;
  ctx.fillStyle = "#22b45e";
  ctx.beginPath(); ctx.arc(bx, by, 15, 0, 7); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(bx - 7, by);
  ctx.lineTo(bx - 2, by + 6);
  ctx.lineTo(bx + 8, by - 6);
  ctx.stroke();
  ctx.restore();
}

function drawFrame(now) {
  const scene = SCENES[state.scene];
  ctxs.forEach((ctx, side) => {
    ctx.drawImage(painted[side], 0, 0);
    for (const i of state.found) {
      const d = scene.diffs[i];
      drawMarker(ctx, d.x, d.y, Math.min(d.r, 46), now, state["fresh" + i]);
    }
    if (state.hintAt >= 0 && now < state.hintUntil) {
      const d = scene.diffs[state.hintAt];
      const pulse = 1 + Math.sin(now / 130) * 0.16;
      ctx.save();
      ctx.strokeStyle = "#ffd76a";
      ctx.lineWidth = 6;
      ctx.setLineDash([14, 10]);
      ctx.lineDashOffset = -now / 24;
      ctx.shadowColor = "rgba(0,0,0,.8)";
      ctx.shadowBlur = 6;
      ctx.beginPath(); ctx.arc(d.x, d.y, Math.min(d.r, 52) * pulse, 0, 7); ctx.stroke();
      ctx.restore();
    }
    for (const m of state.wrongMarks) {
      if (m.side !== side) continue;
      const age = now - m.at;
      if (age > 650) continue;
      ctx.save();
      ctx.globalAlpha = 1 - age / 650;
      ctx.strokeStyle = "#ff5347";
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      const s = 17;
      ctx.beginPath();
      ctx.moveTo(m.x - s, m.y - s); ctx.lineTo(m.x + s, m.y + s);
      ctx.moveTo(m.x + s, m.y - s); ctx.lineTo(m.x - s, m.y + s);
      ctx.stroke();
      ctx.restore();
    }
    for (const sp of state.sparkles) {
      const age = (now - sp.at) / 750;
      if (age > 1) continue;
      ctx.save();
      ctx.globalAlpha = 1 - age;
      ctx.fillStyle = sp.color;
      const x = sp.x + sp.vx * age * 46;
      const y = sp.y + sp.vy * age * 46 + age * age * 34;
      ctx.translate(x, y);
      ctx.rotate(age * 4 + sp.spin);
      const s = sp.size * (1 - age * 0.5);
      ctx.fillRect(-s, -s / 3, s * 2, s * 0.66);
      ctx.fillRect(-s / 3, -s, s * 0.66, s * 2);
      ctx.restore();
    }
  });
  state.sparkles = state.sparkles.filter((sp) => now - sp.at < 800);
  state.wrongMarks = state.wrongMarks.filter((m) => now - m.at < 700);
}

function burst(x, y) {
  const colors = ["#ffd76a", "#3ddc84", "#ff9ecf", "#a8e6ff", "#fff3cf"];
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
    state.sparkles.push({
      x, y,
      vx: Math.cos(a) * (0.5 + Math.random() * 0.8),
      vy: Math.sin(a) * (0.5 + Math.random() * 0.8) - 0.35,
      size: 4 + Math.random() * 5,
      color: colors[i % colors.length],
      spin: Math.random() * 3,
      at: performance.now(),
    });
  }
}

function showCard({ title, sub, body, rules, stars, button, foot }) {
  $("card-title").textContent = title;
  $("card-sub").textContent = sub;
  $("card-body").innerHTML = body;
  $("card-rules").innerHTML = rules || "";
  $("card-rules").style.display = rules ? "" : "none";
  $("card-stars").textContent = stars || "";
  $("btn-play").innerHTML = button;
  $("card-foot").textContent = foot || "";
  $("overlay").classList.add("show");
}
function hideCard() { $("overlay").classList.remove("show"); }

function startScene(index, keepScore = true) {
  state.scene = index;
  state.found = new Set();
  state.hintAt = -1;
  state.streak = 0;
  state.mistakes = 0;
  state.timeLeft = SCENES[index].time;
  state.lastTickSecond = -1;
  if (!keepScore) { state.score = 0; state.hints = 3; }
  paintScenePanels();
  state.mode = "play";
  hideCard();
  refreshHud();
  toast(`Scene ${index + 1}: ${SCENES[index].name} — find 5!`);
}

function sceneCleared() {
  const bonus = Math.ceil(state.timeLeft) * 10;
  state.score += bonus;
  const last = state.scene === SCENES.length - 1;
  playFanfare(last);
  refreshHud();
  if (last) {
    state.mode = "win";
    const stars = state.score >= 4200 ? "★★★" : state.score >= 3000 ? "★★☆" : "★☆☆";
    showCard({
      title: "MARKET MASTER!",
      sub: "Every stall, every secret — found.",
      body: `You cleared all <strong>5 scenes</strong> and finished with
             <strong>${state.score.toLocaleString("en-US")} points</strong>. The lanterns approve.`,
      stars,
      button: "▶&nbsp; Play again",
      foot: "Tip: streaks multiply finds — wrong clicks break them.",
    });
  } else {
    state.mode = "clear";
    showCard({
      title: "SCENE CLEAR!",
      sub: `${SCENES[state.scene].name} — all 5 found`,
      body: `Time bonus <strong>+${bonus}</strong> · Score
             <strong>${state.score.toLocaleString("en-US")}</strong><br>
             Next stall: <strong>${SCENES[state.scene + 1].name}</strong> — the changes get sneakier.`,
      stars: "★ ★ ★",
      button: `▶&nbsp; Next: ${SCENES[state.scene + 1].name}`,
      foot: `Scene ${state.scene + 2} of ${SCENES.length} · ${SCENES[state.scene + 1].time} seconds · hints left: ${state.hints}`,
    });
  }
}

function timeUp() {
  state.mode = "timeup";
  playWrong();
  const left = SCENES[state.scene].diffs.length - state.found.size;
  showCard({
    title: "LANTERNS OUT!",
    sub: `${SCENES[state.scene].name} — ${left} still hiding`,
    body: `So close! The unfound changes were:<br><strong>${
      SCENES[state.scene].diffs
        .filter((_, i) => !state.found.has(i))
        .map((d) => d.label)
        .join(" · ")
    }</strong>`,
    button: "▶&nbsp; Try this scene again",
    foot: `Score so far: ${state.score.toLocaleString("en-US")} · hints left: ${state.hints}`,
  });
  refreshHud();
}

function onPanelClick(side, event) {
  if (state.mode !== "play") return;
  const rect = canvases[side].getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * PANEL_W;
  const y = ((event.clientY - rect.top) / rect.height) * PANEL_H;
  const diffs = SCENES[state.scene].diffs;
  let best = -1, bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= Math.max(d.r, 30) && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0) {
    state.found.add(best);
    state["fresh" + best] = performance.now();
    if (state.hintAt === best) state.hintAt = -1;
    const gained = 100 * (1 + Math.min(state.streak, 4));
    state.score += gained;
    state.streak += 1;
    playFound(state.streak);
    burst(diffs[best].x, diffs[best].y);
    const left = diffs.length - state.found.size;
    toast(left ? `Found it! +${gained} · ${left} to go` : `Found it! +${gained}`);
    refreshHud();
    if (left === 0) setTimeout(sceneCleared, 650);
  } else {
    state.streak = 0;
    state.mistakes += 1;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.wrongMarks.push({ side, x, y, at: performance.now() });
    playWrong();
    const fig = canvases[side].closest(".panel");
    fig.classList.remove("shake");
    void fig.offsetWidth;
    fig.classList.add("shake");
    toast("Not there — −5 seconds!", true);
    refreshHud();
    if (state.timeLeft <= 0) timeUp();
  }
}

function useHint() {
  if (state.mode !== "play" || state.hints <= 0) return;
  const remaining = SCENES[state.scene].diffs
    .map((_, i) => i)
    .filter((i) => !state.found.has(i));
  if (!remaining.length) return;
  state.hints -= 1;
  state.score = Math.max(0, state.score - 50);
  state.hintAt = remaining[Math.floor(Math.random() * remaining.length)];
  state.hintUntil = performance.now() + 2600;
  playHint();
  toast("Hint: follow the golden ring (−50)");
  refreshHud();
}

function togglePause() {
  if (state.mode === "play") {
    state.mode = "pause";
    showCard({
      title: "PAUSED",
      sub: `${SCENES[state.scene].name} waits for you`,
      body: `Score <strong>${state.score.toLocaleString("en-US")}</strong> ·
             ${SCENES[state.scene].diffs.length - state.found.size} differences still hiding.`,
      button: "▶&nbsp; Keep hunting",
      foot: "Press P or Enter to resume",
    });
  } else if (state.mode === "pause") {
    state.mode = "play";
    hideCard();
  }
  refreshHud();
}

function primaryAction() {
  if (state.mode === "menu" || state.mode === "win") startScene(0, false);
  else if (state.mode === "clear") startScene(state.scene + 1);
  else if (state.mode === "timeup") startScene(state.scene);
  else if (state.mode === "pause") togglePause();
}

// ---- wiring ----
canvases.forEach((c, side) => c.addEventListener("click", (e) => onPanelClick(side, e)));
$("btn-play").addEventListener("click", primaryAction);
$("btn-hint").addEventListener("click", useHint);
$("btn-pause").addEventListener("click", togglePause);
$("btn-restart").addEventListener("click", () => startScene(0, false));
$("btn-sound").addEventListener("click", (e) => {
  e.target.textContent = toggleMute() ? "Sound: Off" : "Sound: On";
});
window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (k === "h") useHint();
  else if (k === "p") togglePause();
  else if (k === "r") startScene(0, false);
  else if (k === "enter" || k === " ") { e.preventDefault(); primaryAction(); }
});

// Fit the fixed 1280x720 stage into any window.
function fitStage() {
  const s = Math.min(innerWidth / 1280, innerHeight / 720, 1);
  $("stage").style.transform = `scale(${s})`;
}
window.addEventListener("resize", fitStage);
fitStage();

// ---- screenshot / demo states (?shot=cover|menu|hint|win) ----
function applyShot(shot) {
  if (shot && shot.startsWith("scene")) {
    const n = Math.min(SCENES.length, Math.max(1, Number(shot.slice(5)) || 1));
    startScene(n - 1, false);
    state.found = new Set([1]);
    state.score = 700;
    state.timeLeft = Math.round(SCENES[n - 1].time * 0.62);
    $("toast").className = "";
    refreshHud();
    return;
  }
  if (shot === "menu") {
    state.scene = 0;
    paintScenePanels();
    refreshHud();
    return;
  }
  if (shot === "cover") {
    startScene(0, false);
    state.found = new Set([0, 4]);
    state.score = 300;
    state.streak = 2;
    state.timeLeft = 47;
    $("toast").className = "";
    refreshHud();
    return;
  }
  if (shot === "hint") {
    startScene(2, false);
    state.found = new Set([0]);
    state.score = 1250;
    state.streak = 1;
    state.hints = 2;
    state.timeLeft = 38;
    state.hintAt = 3;
    state.hintUntil = performance.now() + 60000;
    $("toast").className = "";
    refreshHud();
    return;
  }
  if (shot === "win") {
    startScene(4, false);
    state.found = new Set([0, 1, 2, 3, 4]);
    state.score = 4650;
    state.timeLeft = 23;
    $("toast").className = "";
    refreshHud();
    state.mode = "win";
    showCard({
      title: "MARKET MASTER!",
      sub: "Every stall, every secret — found.",
      body: `You cleared all <strong>5 scenes</strong> and finished with
             <strong>4,650 points</strong>. The lanterns approve.`,
      stars: "★★★",
      button: "▶&nbsp; Play again",
      foot: "Tip: streaks multiply finds — wrong clicks break them.",
    });
  }
}

// ---- main loop ----
let lastNow = performance.now();
function loop(now) {
  const dt = Math.min(0.1, (now - lastNow) / 1000);
  lastNow = now;
  if (state.mode === "play" && !state.shot) {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (whole <= 5 && whole >= 1 && whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      playTick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      refreshHud();
      timeUp();
    } else {
      refreshHud();
    }
  }
  drawFrame(now);
  requestAnimationFrame(loop);
}

paintScenePanels();
refreshHud();
if (state.shot) applyShot(state.shot);
requestAnimationFrame(loop);
