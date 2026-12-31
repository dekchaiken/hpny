/* =========================================================
   แก้ข้อความตรงนี้ได้เลย
   ========================================================= */
const CONFIG = {
  targetYear: 2027,          // ปีที่จะนับถอยหลังไปหา (เที่ยงคืน 1 ม.ค. ตามเวลาเครื่องคนเปิด)
  herName: "อิ๊ง",            // ชื่อเล่นของเค้า (ใช้ในคำอวยพร)
  helloText: "ถึงอิ๊งงงงง",    // ข้อความบนสุดของหน้านับถอยหลัง
  fromName: "เคนเอง",        // ลงชื่อท้ายการ์ด
  readySeconds: 60,          // เริ่มโหมด "เตรียมตัว" กี่วินาทีก่อนเที่ยงคืน
  bigCountFrom: 10,          // ตัวเลขใหญ่กลางจอเริ่มนับจากเท่าไหร่
  envelopeDelay: 2500,       // หลังตัวหนังสือ Happy New Year ขึ้น กี่ ms ถึงจะโชว์ซองจดหมาย
  skyWords: ["2027", "{name}"], // คำที่พลุจะเขียนกลางฟ้าตอนเที่ยงคืน ทีละคำ
  skyHold: 2800,             // ค้างตัวหนังสือบนฟ้ากี่ ms
  scratchText: "ถูตรงนี้เลย",  // ข้อความบนแผ่นปิดรูป
  scratchHint: "มีอะไรซ่อนอยู่นะ",
  photoCaption: "วันนั้น",
  music: "",                 // ใส่ชื่อไฟล์เพลง เช่น "music.mp3" (วางไว้โฟลเดอร์เดียวกัน) ถ้าไม่ใช้ปล่อยว่าง

  message:
`สวัสดีปีใหม่นะ {name}

ขอบคุณที่ปีที่ผ่านมาได้รู้จักกัน
แล้วก็มีช่วงเวลาดีๆ ด้วยกัน

ปีนี้ขอให้ชีวิตดีต่อใจ
เจออะไรก็ใจฟู ไม่มีเรื่องให้เครียดเลย

ขอให้อยู่น่ารักๆ แบบนี้กับเคนไปนานๆ น้าาา
พาเคนออกไปเที่ยวบ่อยๆ
แล้วก็ไปหาของอร่อยๆ กินกันตลอดๆ ไปเยยยยย`,
  sign: "— {from}",

  // คูปองลับ (ปลดล็อคเมื่อเปิดตั๋วครบ 4 ใบ)
  secretTitle: "ขอเป็นแฟนอิ๊งได้มั้ย",
  secretMessage: "ที่ผ่านมาได้คุย ได้รู้จักกัน เคนมีความสุขมากเลย\nปีนี้ขอเลื่อนขั้นจากคนที่คุยกัน มาเป็นแฟนได้มั้ยครับ\n\nเคนอยากรู้จักอิ๊งไปเรื่อยๆ\nอิ๊งอยากรู้จักเคนไปเรื่อยๆ เหมือนกันมั้ยคั้บ",
  answerEndpoint: "/api/answer", // ฟังก์ชันบน Vercel ที่ส่งคำตอบเข้า Discord

  waitingLines: [
    "รอไปด้วยกันนะ",
    "ปีนี้ดีใจที่ได้รู้จักกัน",
    "อย่าเพิ่งหลับนะ เดี๋ยวพลาด",
    "เที่ยงคืนมีเซอร์ไพรส์นิดนึง",
    "เตรียมคำอธิษฐานไว้ได้เลย",
  ],
  readyLines: [
    "คิดคำอธิษฐานไว้ยัง?",
    "อีกนิดเดียวแล้ว!",
    "บ๊ายบายปี {this}",
  ],
};

/* ========================================================= */

const $ = (s) => document.querySelector(s);
const body = document.body;
const params = new URLSearchParams(location.search);

// ---- เป้าหมายเวลา (มีโหมดทดสอบ) ----
// ?test=20  → นับถอยหลัง 20 วินาทีจากตอนเปิด
// ?skip     → ข้ามไปหน้าปีใหม่เลย
let target = new Date(CONFIG.targetYear, 0, 1, 0, 0, 0).getTime();
if (params.has("test")) target = Date.now() + (parseInt(params.get("test"), 10) || 75) * 1000;
if (params.has("skip")) target = Date.now() - 1000;

const yearStart = new Date(CONFIG.targetYear - 1, 0, 1).getTime();
const fill = (s) =>
  s.replaceAll("{name}", CONFIG.herName).replaceAll("{from}", CONFIG.fromName)
   .replaceAll("{this}", CONFIG.targetYear - 1).replaceAll("{next}", CONFIG.targetYear);

/* ================= ไอคอน SVG ================= */
const ICONS = {
  heart: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 20.5s-7.6-4.6-9.4-9.4C1.2 7.6 3.4 4 7 4c2.1 0 3.6 1.1 5 3 1.4-1.9 2.9-3 5-3 3.6 0 5.8 3.6 4.4 7.1-1.8 4.8-9.4 9.4-9.4 9.4z"/></svg>',
  sparkle: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1.5c.7 5.4 2.6 7.6 8.5 8.5-5.9.9-7.8 3.1-8.5 8.5-.7-5.4-2.6-7.6-8.5-8.5 5.9-.9 7.8-3.1 8.5-8.5z"/><path d="M19 15.5c.3 2.1 1 2.9 3 3.2-2 .3-2.7 1.1-3 3.3-.3-2.2-1-3-3-3.3 2-.3 2.7-1.1 3-3.2z" opacity=".7"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.8l2.7 5.6 6.1.8c.6.1.9.9.4 1.3l-4.5 4.3 1.1 6.1c.1.6-.6 1.1-1.2.8L12 18.8l-5.6 2.9c-.6.3-1.3-.2-1.2-.8l1.1-6.1-4.5-4.3c-.5-.4-.2-1.2.4-1.3l6.1-.8L11 2.8c.3-.6 1.1-.6 1.4 0z" stroke="currentColor" stroke-width="1" stroke-linejoin="round"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7.5l8 5.5 8-5.5"/></svg>',
  burst: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M12 2.5v3.5M12 18v3.5M2.5 12H6M18 12h3.5M5.3 5.3l2.4 2.4M16.3 16.3l2.4 2.4M5.3 18.7l2.4-2.4M16.3 7.7l2.4-2.4"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  music: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5" fill="currentColor"/><circle cx="17.5" cy="16" r="2.5" fill="currentColor"/></svg>',
};
document.querySelectorAll("[data-icon]").forEach((el) => (el.innerHTML = ICONS[el.dataset.icon] || ""));

$("#hello").textContent = fill(CONFIG.helloText);
$("#nextYear").textContent = CONFIG.targetYear;
$("#thisYear").textContent = CONFIG.targetYear - 1;
$("#hnyYear").textContent = CONFIG.targetYear;
$("#cardTitle").textContent = `Happy New Year ${CONFIG.targetYear}`;
$("#photoCaption").textContent = "ถูรูปดูสิ";

/* ================= ดาว / ดาวตก / หัวใจ ================= */
(function makeStars() {
  const box = $("#stars");
  const n = Math.min(160, Math.floor((innerWidth * innerHeight) / 7000));
  for (let i = 0; i < n; i++) {
    const s = document.createElement("i");
    s.className = "star";
    const size = Math.random() * 2.2 + 0.6;
    s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 75}%;width:${size}px;height:${size}px;--d:${2 + Math.random() * 4}s;--delay:${-Math.random() * 5}s`;
    box.appendChild(s);
  }
})();

function shootingStar() {
  const el = document.createElement("i");
  el.className = "shoot";
  el.style.left = 40 + Math.random() * 60 + "%";
  el.style.top = Math.random() * 35 + "%";
  $("#shooting").appendChild(el);
  setTimeout(() => el.remove(), 1400);
}
setInterval(() => { if (Math.random() < 0.5) shootingStar(); }, 3500);

const FLOAT_ICONS = ["heart", "sparkle", "star", "sparkle", "heart"];
const FLOAT_COLORS = ["#ff8fb7", "#ffc2d9", "#ffe08a", "#c3b5ff", "#ffd6a5"];
const pick = (a) => a[(Math.random() * a.length) | 0];
function makeFloater(cls) {
  const h = document.createElement("span");
  h.className = cls;
  h.innerHTML = ICONS[pick(FLOAT_ICONS)];
  h.style.setProperty("--c", pick(FLOAT_COLORS));
  return h;
}
function floatHeart() {
  const h = makeFloater("floater");
  h.style.left = Math.random() * 100 + "%";
  h.style.setProperty("--s", 12 + Math.random() * 14 + "px");
  h.style.setProperty("--t", 6 + Math.random() * 5 + "s");
  h.style.setProperty("--x", (Math.random() - 0.5) * 160 + "px");
  h.style.setProperty("--r", (Math.random() - 0.5) * 90 + "deg");
  $("#floaters").appendChild(h);
  setTimeout(() => h.remove(), 12000);
}
setInterval(() => { if (!document.hidden) floatHeart(); }, 900);

function heartBurst(x, y, n = 10) {
  for (let i = 0; i < n; i++) {
    const h = makeFloater("floater pop");
    const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 90;
    h.style.left = x + "px";
    h.style.top = y + "px";
    h.style.setProperty("--s", 14 + Math.random() * 14 + "px");
    h.style.setProperty("--x", Math.cos(a) * d + "px");
    h.style.setProperty("--y", Math.sin(a) * d - 40 + "px");
    h.style.setProperty("--r", (Math.random() - 0.5) * 120 + "deg");
    $("#pops").appendChild(h);
    setTimeout(() => h.remove(), 1700);
  }
}

/* ================= วิวเมือง (skyline) ================= */
const sky = $("#skyline"), sctx = sky.getContext("2d");
let buildings = [];
function buildSkyline() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  sky.width = innerWidth * dpr; sky.height = innerHeight * dpr;
  sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const W = innerWidth, H = innerHeight;
  const base = H * (W < 600 ? 0.8 : 0.78);
  buildings = [];
  let x = -10;
  // แถวหลัง
  while (x < W + 10) {
    const w = 30 + Math.random() * 60;
    const h = 40 + Math.random() * H * 0.18;
    buildings.push({ x, w, h, layer: 0 });
    x += w + 2;
  }
  x = -20;
  // แถวหน้า
  while (x < W + 20) {
    const w = 40 + Math.random() * 70;
    const h = 30 + Math.random() * H * 0.14;
    buildings.push({ x, w, h, layer: 1, spire: Math.random() < 0.15 });
    x += w + 6 + Math.random() * 20;
  }
  drawSkyline(base, W, H);
}
function drawSkyline(base, W, H) {
  sctx.clearRect(0, 0, W, H);
  for (const b of buildings) {
    const top = base - b.h + (b.layer ? 20 : 0);
    sctx.fillStyle = b.layer ? "#120c2a" : "#1d1640";
    sctx.fillRect(b.x, top, b.w, H - top);
    if (b.spire) {
      sctx.beginPath();
      sctx.moveTo(b.x + b.w / 2 - 4, top);
      sctx.lineTo(b.x + b.w / 2, top - 28);
      sctx.lineTo(b.x + b.w / 2 + 4, top);
      sctx.fill();
      sctx.fillStyle = "#ff6f9f";
      sctx.beginPath(); sctx.arc(b.x + b.w / 2, top - 30, 2.5, 0, 7); sctx.fill();
    }
    // หน้าต่าง
    for (let wy = top + 8; wy < H - 6; wy += 11) {
      for (let wx = b.x + 6; wx < b.x + b.w - 6; wx += 9) {
        if (Math.random() < (b.layer ? 0.22 : 0.12)) {
          const c = ["#ffe08a", "#ffd6a5", "#ffc2d9", "#fff3c4"][(Math.random() * 4) | 0];
          sctx.fillStyle = c;
          sctx.globalAlpha = b.layer ? 0.85 : 0.45;
          sctx.fillRect(wx, wy, 3.5, 5);
          sctx.globalAlpha = 1;
        }
      }
    }
  }
  // หมอกเรืองแสงตรงขอบฟ้า
  const g = sctx.createLinearGradient(0, base - 80, 0, H);
  g.addColorStop(0, "rgba(255,143,183,0)");
  g.addColorStop(0.5, "rgba(255,143,183,0.08)");
  g.addColorStop(1, "rgba(10,6,30,0.5)");
  sctx.fillStyle = g;
  sctx.fillRect(0, base - 80, W, H - base + 80);
}

/* ================= พลุ ================= */
const fw = $("#fireworks"), ctx = fw.getContext("2d");
let fwW = 0, fwH = 0;
const rockets = [], sparks = [];
let autoFire = false;
const PALETTE = [
  ["#ff8fb7", "#ffc2d9", "#fff"],
  ["#ffe08a", "#ffb347", "#fff"],
  ["#c3b5ff", "#8ec5ff", "#fff"],
  ["#7af5d1", "#b6ffe9", "#fff"],
  ["#ff6f9f", "#ffd6a5", "#ffe08a"],
];

function sizeFw() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  fwW = innerWidth; fwH = innerHeight;
  fw.width = fwW * dpr; fw.height = fwH * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function launch(tx, ty) {
  const x = tx ?? fwW * (0.15 + Math.random() * 0.7);
  const y = ty ?? fwH * (0.12 + Math.random() * 0.35);
  rockets.push({
    x: x + (Math.random() - 0.5) * 60, y: fwH, tx: x, ty: y,
    vy: -(9 + Math.random() * 3), trail: [],
    colors: PALETTE[(Math.random() * PALETTE.length) | 0],
    type: Math.random() < 0.25 ? "heart" : Math.random() < 0.35 ? "ring" : "peony",
  });
}

function explode(r) {
  const { x, y, colors, type } = r;
  const n = type === "heart" ? 90 : 110;
  for (let i = 0; i < n; i++) {
    let vx, vy;
    if (type === "heart") {
      const t = (i / n) * Math.PI * 2;
      vx = (16 * Math.sin(t) ** 3) * 0.33;
      vy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.33;
    } else if (type === "ring") {
      const a = (i / n) * Math.PI * 2, s = 5;
      vx = Math.cos(a) * s; vy = Math.sin(a) * s;
    } else {
      const a = Math.random() * Math.PI * 2, s = Math.random() * 6 + 1;
      vx = Math.cos(a) * s; vy = Math.sin(a) * s;
    }
    sparks.push({
      x, y, vx, vy, life: 1,
      decay: 0.009 + Math.random() * 0.01,
      color: colors[(Math.random() * colors.length) | 0],
      size: 1.4 + Math.random() * 1.6,
      twinkle: Math.random() < 0.3,
    });
  }
  // กลิตเตอร์เล็กๆ
  for (let i = 0; i < 25; i++) {
    const a = Math.random() * Math.PI * 2, s = Math.random() * 2.5;
    sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, decay: 0.02, color: "#fff", size: 1, twinkle: true });
  }
}

function fwLoop() {
  ctx.globalCompositeOperation = "destination-out";
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.fillRect(0, 0, fwW, fwH);
  ctx.globalCompositeOperation = "lighter";

  for (let i = rockets.length - 1; i >= 0; i--) {
    const r = rockets[i];
    r.x += (r.tx - r.x) * 0.03;
    r.y += r.vy;
    r.vy *= 0.985;
    ctx.fillStyle = "#fff6d5";
    ctx.beginPath(); ctx.arc(r.x, r.y, 2, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,210,160,0.5)";
    ctx.beginPath(); ctx.arc(r.x, r.y + 6, 1.4, 0, 7); ctx.fill();
    if (r.y <= r.ty || r.vy > -2) { (r.onExplode || explode)(r); rockets.splice(i, 1); }
  }
  for (let i = sparks.length - 1; i >= 0; i--) {
    const p = sparks[i];
    if (p.mode === "form") {
      p.t++;
      if (p.t < 14) { p.vx *= 0.9; p.vy *= 0.9; p.x += p.vx; p.y += p.vy; }
      else { p.x += (p.tx - p.x) * 0.1; p.y += (p.ty - p.y) * 0.1; }
      if (performance.now() > p.release) {
        p.mode = null; p.vx = (Math.random() - 0.5) * 1.4; p.vy = -Math.random() * 0.6;
        p.decay = 0.01 + Math.random() * 0.012;
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 0.75 + Math.random() * 0.25;
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color; ctx.shadowBlur = 6;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 7); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.globalCompositeOperation = "lighter";
      continue;
    }
    p.vx *= 0.975; p.vy = p.vy * 0.975 + 0.05;
    p.x += p.vx; p.y += p.vy;
    p.life -= p.decay;
    if (p.life <= 0) { sparks.splice(i, 1); continue; }
    const a = p.twinkle ? p.life * (0.4 + Math.random() * 0.6) : p.life;
    ctx.globalAlpha = Math.max(a, 0);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(fwLoop);
}

/* ---- พลุเขียนตัวหนังสือ ---- */
let skyWriting = false;
function sampleText(text) {
  const W = Math.floor(fwW), H = Math.floor(fwH);
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d");
  const font = (px) => `800 ${px}px "JetBrains Mono", "IBM Plex Sans Thai", sans-serif`;
  let size = Math.min(H * 0.26, W * 0.42);
  g.font = font(size);
  const w = g.measureText(text).width;
  if (w > W * 0.86) { size *= (W * 0.86) / w; g.font = font(size); }
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff";
  g.fillText(text, W / 2, H * 0.42);
  const data = g.getImageData(0, 0, W, H).data;
  const step = Math.max(4, Math.round(size / 24));
  const pts = [];
  for (let y = 0; y < H; y += step)
    for (let x = 0; x < W; x += step)
      if (data[(y * W + x) * 4 + 3] > 128) pts.push([x + (Math.random() - 0.5) * 2, y + (Math.random() - 0.5) * 2]);
  return pts;
}
function skyWrite(text, colors) {
  const cx = fwW / 2, cy = fwH * 0.42;
  rockets.push({
    x: cx, y: fwH, tx: cx, ty: cy, vy: -((fwH - cy) * 0.015 + 8), colors, type: "ring",
    onExplode: (r) => {
      explode(r);
      const release = performance.now() + CONFIG.skyHold;
      for (const [tx, ty] of sampleText(text)) {
        const a = Math.random() * Math.PI * 2, sp = 2 + Math.random() * 8;
        sparks.push({
          x: r.x, y: r.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, tx, ty, t: 0, mode: "form", release,
          life: 1, decay: 0.012, color: colors[(Math.random() * colors.length) | 0],
          size: 1.4 + Math.random() * 1.2, twinkle: true,
        });
      }
    },
  });
}

let autoTimer = null;
function startAutoFire() {
  if (autoFire) return;
  autoFire = true;
  const tick = () => {
    if (!document.hidden && !skyWriting && sparks.length < 2200) {
      launch();
      if (Math.random() < 0.35) setTimeout(launch, 180);
    }
    autoTimer = setTimeout(tick, 550 + Math.random() * 700);
  };
  tick();
}
function finale() {
  for (let i = 0; i < 9; i++) setTimeout(() => launch(), i * 140);
}

/* ================= นับถอยหลัง ================= */
const nums = {};
document.querySelectorAll(".num").forEach((el) => (nums[el.dataset.u] = el));
const pad = (n) => String(n).padStart(2, "0");
const RING_LEN = 2 * Math.PI * 52;

let phase = "wait";
let lastBig = null;

function setPhase(p) {
  if (phase === p) return;
  phase = p;
  body.classList.remove("phase-wait", "phase-ready", "phase-celebrate");
  body.classList.add("phase-" + p);
}

function setNum(u, v) {
  const el = nums[u];
  if (el.textContent !== v) {
    el.textContent = v;
    el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick");
  }
}

function update() {
  const now = Date.now();
  const left = target - now;

  if (left <= 0) { celebrate(); return; }

  const secs = Math.ceil(left / 1000);

  // year progress
  const pct = Math.min(100, ((now - yearStart) / (target - yearStart)) * 100);
  $("#yearFill").style.width = pct + "%";
  $("#yearPct").textContent = (pct >= 99.99 ? pct.toFixed(3) : pct.toFixed(2)) + "%";

  if (secs > CONFIG.readySeconds) {
    setPhase("wait");
    const d = Math.floor(secs / 86400), h = Math.floor((secs % 86400) / 3600),
          m = Math.floor((secs % 3600) / 60), s = secs % 60;
    nums.d.parentElement.classList.toggle("hide", d === 0);
    setNum("d", pad(d)); setNum("h", pad(h)); setNum("m", pad(m)); setNum("s", pad(s));
  } else {
    setPhase("ready");
    $("#ringNum").textContent = secs;
    const off = RING_LEN * (1 - left / (CONFIG.readySeconds * 1000));
    $("#ringFg").style.strokeDashoffset = off;
    $("#ringGlow2").style.strokeDashoffset = off;
    if (secs <= CONFIG.bigCountFrom && secs !== lastBig) {
      lastBig = secs;
      showBig(secs);
    }
  }
  requestAnimationFrame(update);
}

function showBig(n) {
  const box = $("#bignum");
  box.innerHTML = "";
  const s = document.createElement("span");
  s.textContent = n;
  if (n <= 3) {
    s.className = "final";
    document.body.classList.remove("shake"); void document.body.offsetWidth;
    document.body.classList.add("shake");
    launch(fwW / 2 + (Math.random() - 0.5) * 200, fwH * 0.3);
  }
  box.appendChild(s);
  $("#readyScreen").style.opacity = 0.15;
}

// ข้อความหมุนๆ
let wi = 0, ri = 0;
setInterval(() => {
  if (phase === "wait") {
    const el = $("#rotating"), box = el.parentElement;
    box.classList.add("out");
    setTimeout(() => { wi = (wi + 1) % CONFIG.waitingLines.length; el.textContent = fill(CONFIG.waitingLines[wi]); box.classList.remove("out"); }, 500);
  } else if (phase === "ready") {
    const el = $("#readySub");
    ri = (ri + 1) % CONFIG.readyLines.length;
    el.textContent = fill(CONFIG.readyLines[ri]);
  }
}, 4000);

/* ================= ปีใหม่! ================= */
let celebrated = false;
function celebrate() {
  if (celebrated) return;
  celebrated = true;
  $("#bignum").innerHTML = "";
  $("#readyScreen").style.opacity = "";
  const f = $("#flash");
  f.classList.add("go");
  setTimeout(() => f.classList.remove("go"), 1500);
  setPhase("celebrate");
  for (let i = 0; i < 5; i++) setTimeout(() => launch(), i * 160);
  for (let i = 0; i < 25; i++) setTimeout(floatHeart, i * 80);

  // พลุเขียนคำทีละคำ แล้วค่อยให้ตัวหนังสือ Happy New Year ตกลงมา
  skyWriting = true;
  const SKY_COLORS = [["#ffd25e", "#ffe08a", "#ffb347"], ["#ff8fb7", "#ff6f9f", "#ffc2d9"], ["#c3b5ff", "#a993ff", "#e7d9ff"]];
  const words = CONFIG.skyWords.map(fill);
  let t = 1000;
  words.forEach((w, i) => {
    setTimeout(() => skyWrite(w, SKY_COLORS[i % SKY_COLORS.length]), t);
    t += CONFIG.skyHold + 1700;
  });
  setTimeout(() => {
    skyWriting = false;
    body.classList.add("titles-in");
    finale();
    startAutoFire();
  }, t - 600);
  setTimeout(() => $("#envelopeBtn").classList.add("show"), t + CONFIG.envelopeDelay);
}

/* ================= การ์ด ================= */
let typed = false;
let envBusy = false;
$("#envelopeBtn").addEventListener("click", (e) => {
  e.stopPropagation();
  const btn = $("#envelopeBtn");
  if (envBusy) return;
  envBusy = true;
  startMusic();
  const r = btn.querySelector(".envelope").getBoundingClientRect();
  btn.classList.add("opening");                                  // ตราหัวใจเด้งหาย
  heartBurst(r.left + r.width / 2, r.top + r.height / 2, 12);
  setTimeout(() => btn.classList.add("flap-open"), 280);         // ฝาเปิด
  setTimeout(() => btn.classList.add("letter-out"), 780);        // จดหมายเลื่อนขึ้น
  setTimeout(() => btn.classList.add("letter-zoom"), 1450);      // จดหมายลอยเข้ากลางจอ
  setTimeout(() => {
    heartBurst(innerWidth / 2, innerHeight / 2, 18);
    $("#cardOverlay").classList.add("show");
    const img = $("#photo");
    if (img.complete) setupScratch(); else img.addEventListener("load", setupScratch, { once: true });
    if (!typed) { typed = true; setTimeout(typeMessage, 700); }
  }, 1750);
});

/* ปิดการ์ดแล้ว เก็บจดหมายกลับเข้าซอง */
function resetEnvelope() {
  const btn = $("#envelopeBtn");
  btn.classList.remove("letter-zoom");
  setTimeout(() => btn.classList.remove("letter-out"), 350);
  setTimeout(() => btn.classList.remove("flap-open"), 900);
  setTimeout(() => { btn.classList.remove("opening"); envBusy = false; }, 1400);
}

function typeMessage() {
  const el = $("#cardMsg");
  const text = fill(CONFIG.message);
  const chars = Array.from(text); // รองรับอีโมจิ
  let i = 0;
  const caret = '<span class="caret"></span>';
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  (function step() {
    i++;
    el.innerHTML = esc(chars.slice(0, i).join("")) + caret;
    if (i < chars.length) {
      const c = chars[i - 1];
      setTimeout(step, c === "\n" ? 260 : 38);
    } else {
      el.innerHTML = esc(text);
      $("#cardSign").textContent = fill(CONFIG.sign);
      $("#cardSign").classList.add("show");
      document.querySelector(".card-actions").classList.add("show");
    }
  })();
}

/* ปิดหน้าต่างแบบมีแอนิเมชัน (ใช้ร่วมกันทุกหน้าต่าง) */
function closeOverlay(el, extraClass, after) {
  if (!el.classList.contains("show") || el.classList.contains("closing")) return;
  el.classList.add("closing");
  if (extraClass) el.classList.add(extraClass);
  setTimeout(() => {
    el.style.transition = "none";          // ซ่อนทันที ไม่ให้ภาพเดิมโผล่กลับมา
    el.classList.remove("show", "closing");
    if (extraClass) el.classList.remove(extraClass);
    void el.offsetWidth;
    el.style.transition = "";
    after && after();
  }, 420);
}

$("#cardClose").addEventListener("click", (e) => {
  e.stopPropagation();
  closeOverlay($("#cardOverlay"), null, resetEnvelope);
});
$("#cardOverlay").addEventListener("click", (e) => {
  if (e.target.id === "cardOverlay") $("#cardClose").click();
});
$("#wishBtn").addEventListener("click", (e) => {
  e.stopPropagation();
  const r = e.currentTarget.getBoundingClientRect();
  heartBurst(r.left + r.width / 2, r.top, 14);
  openTickets();
});
$("#moreFw").addEventListener("click", (e) => {
  e.stopPropagation();
  closeOverlay($("#cardOverlay"), null, resetEnvelope);
  finale();
});

/* ================= ขูดรูป ================= */
let scratchReady = false, scratched = false;
function setupScratch() {
  if (scratchReady) return;
  scratchReady = true;
  const cv = $("#scratch"), img = $("#photo");
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = img.clientWidth, h = img.clientHeight;
  cv.width = w * dpr; cv.height = h * dpr;
  const g = cv.getContext("2d");
  g.scale(dpr, dpr);
  const grad = g.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, "#ffc2d9"); grad.addColorStop(0.5, "#e7d9ff"); grad.addColorStop(1, "#ffe1c2");
  g.fillStyle = grad; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 80; i++) {
    g.fillStyle = pick(["#fff", "#ff8fb7", "#ffe08a", "#c3b5ff"]);
    g.globalAlpha = 0.75;
    g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 1 + Math.random() * 2.5, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
  g.fillStyle = "#c2557f"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `600 ${Math.round(w / 12)}px "IBM Plex Sans Thai", sans-serif`;
  g.fillText(CONFIG.scratchText, w / 2, h / 2 - w / 30);
  g.font = `400 ${Math.round(w / 22)}px "IBM Plex Sans Thai", sans-serif`;
  g.fillText(CONFIG.scratchHint, w / 2, h / 2 + w / 13);

  g.globalCompositeOperation = "destination-out";
  g.lineCap = g.lineJoin = "round";
  g.lineWidth = w / 7;
  let down = false, last = null, moves = 0;
  const pos = (e) => [e.offsetX, e.offsetY];
  const check = () => {
    if (scratched) return;
    const d = g.getImageData(0, 0, cv.width, cv.height).data;
    let clear = 0, tot = 0;
    for (let i = 3; i < d.length; i += 4 * 37) { tot++; if (d[i] < 128) clear++; }
    if (clear / tot > 0.45) revealPhoto();
  };
  cv.addEventListener("pointerdown", (e) => {
    e.stopPropagation(); e.preventDefault();
    down = true; cv.setPointerCapture(e.pointerId);
    last = pos(e);
    g.beginPath(); g.arc(last[0], last[1], g.lineWidth / 2, 0, 7); g.fill();
  });
  cv.addEventListener("pointermove", (e) => {
    if (!down) return;
    const p = pos(e);
    g.beginPath(); g.moveTo(last[0], last[1]); g.lineTo(p[0], p[1]); g.stroke();
    last = p;
    if (++moves % 8 === 0) check();
    if (Math.random() < 0.2) heartBurst(e.clientX, e.clientY, 1);
  });
  const up = () => { down = false; check(); };
  cv.addEventListener("pointerup", up);
  cv.addEventListener("pointercancel", up);
}
function revealPhoto() {
  scratched = true;
  $("#scratch").classList.add("done");
  $(".polaroid").classList.add("revealed");
  $("#photoCaption").textContent = CONFIG.photoCaption;
  const r = $("#photo").getBoundingClientRect();
  heartBurst(r.left + r.width / 2, r.top + r.height / 2, 24);
}

/* ================= แตะจอ ================= */
document.addEventListener("pointerdown", (e) => {
  if (e.target.closest("button, .card")) return;
  if (phase === "celebrate") launch(e.clientX, e.clientY);
  else heartBurst(e.clientX, e.clientY, 8);
});

/* ================= เพลง (ถ้ามี) ================= */
const audio = $("#music");
function startMusic() {
  if (!CONFIG.music) return;
  if (!audio.src) audio.src = CONFIG.music;
  audio.volume = 0.6;
  audio.play().then(() => $("#musicBtn").classList.add("playing")).catch(() => {});
  $("#musicBtn").hidden = false;
}
$("#musicBtn").addEventListener("click", (e) => {
  e.stopPropagation();
  if (audio.paused) { audio.play(); $("#musicBtn").classList.add("playing"); }
  else { audio.pause(); $("#musicBtn").classList.remove("playing"); }
});

/* ================= start ================= */
function onResize() { sizeFw(); buildSkyline(); }
addEventListener("resize", () => { clearTimeout(onResize.t); onResize.t = setTimeout(onResize, 150); });
onResize();
fwLoop();
$("#rotating").textContent = fill(CONFIG.waitingLines[0]);
update();

/* ================= เอฟเฟกต์ตอนกดปุ่ม (ทุกปุ่ม) ================= */
document.addEventListener("pointerdown", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  b.classList.remove("tapped"); void b.offsetWidth; b.classList.add("tapped");
  if (b.matches(".pill, .react, .t-close, .card-close, .ticket-secret, .music-btn")) {
    const r = b.getBoundingClientRect();
    const rip = document.createElement("span");
    rip.className = "ripple";
    const size = Math.max(r.width, r.height) * 2;
    rip.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
    b.appendChild(rip);
    setTimeout(() => rip.remove(), 650);
  }
}, true);
