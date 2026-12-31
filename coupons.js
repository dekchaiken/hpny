/* =========================================================
   ตั๋ว 4 ใบ + คูปองลับ
   ========================================================= */

const IS_TEST = params.has("test") || params.has("skip");

Object.assign(ICONS, {
  plane: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 3L3 10.5l7 2.6 2.6 7L21 3z" fill="currentColor" fill-opacity=".25"/><path d="M10 13.1l4.5-4.6"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 2L4.5 13.5h6.5L10 22l9-11.5h-6.5L13.5 2z"/></svg>',
  gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="9" width="17" height="11.5" rx="2"/><path d="M2.5 9h19M12 9v11.5"/><path d="M12 9c-1.6-3.6-6-4.2-6-1.6C6 9 9.5 9 12 9zm0 0c1.6-3.6 6-4.2 6-1.6C18 9 14.5 9 12 9z"/></svg>',
  smile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><circle cx="9" cy="10" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="10" r="1.2" fill="currentColor" stroke="none"/><path d="M8 14c1 1.8 2.4 2.8 4 2.8s3-1 4-2.8"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2.5" fill="currentColor" fill-opacity=".2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><circle cx="12" cy="16" r="1.4" fill="currentColor" stroke="none"/></svg>',
  unlock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2.5" fill="currentColor" fill-opacity=".2"/><path d="M8 11V8a4 4 0 0 1 7.6-1.8"/><circle cx="12" cy="16" r="1.4" fill="currentColor" stroke="none"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>',
  pot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11h16v2.5A6.5 6.5 0 0 1 13.5 20h-3A6.5 6.5 0 0 1 4 13.5V11z" fill="currentColor" fill-opacity=".2"/><path d="M2 11h20"/><path class="steam" d="M9 7.5c-1-1 1-2 0-3M12 7c-1-1 1-2 0-3M15 7.5c-1-1 1-2 0-3"/></svg>',
});

const COUPONS = [
  { id: "trip",  no: "01", icon: "plane", title: "คูปองชวนเคนไปเที่ยว", sub: "1 ใบ ใช้ได้ทั้งปี 2027", tone: "sky" },
  { id: "power", no: "02", icon: "bolt",  title: "พลังใจ 100%",          sub: "ใช้ได้ทั้งปี",            tone: "sun" },
  { id: "food",  no: "03", icon: "gift",  title: "เคนเลี้ยงหมูกระทะ",    sub: "ร้านไหนก็ด้ายยยยย",     tone: "peach" },
  { id: "smile", no: "04", icon: "smile", title: "ใจฟูยัง?",              sub: "ถ้าฟูแล้วยิ้มหน่อยดิ",  tone: "pink" },
];

/* ---------- เก็บสถานะ (เปิดตั๋วใบไหนไปแล้ว) ---------- */
const store = {
  get(k, d) { if (IS_TEST) return d; try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { if (IS_TEST) return; try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};
const opened = new Set(store.get("hpny27-opened", []));

/* ---------- สร้าง DOM ---------- */
const ticketsEl = document.createElement("div");
ticketsEl.className = "tickets-overlay";
ticketsEl.innerHTML = `
  <div class="tickets-panel">
    <button class="t-close" aria-label="ปิด">${ICONS.x}</button>
    <p class="t-kicker">${ICONS.sparkle}<span>ของขวัญปีใหม่</span>${ICONS.sparkle}</p>
    <h3 class="t-title">เลือกตั๋วได้เลย</h3>
    <p class="t-sub">เปิดครบ 4 ใบ มีของลับปลดล็อคด้วยนะ</p>
    <div class="ticket-grid">
      ${COUPONS.map((c) => `
        <button class="ticket tone-${c.tone}" data-id="${c.id}">
          <span class="ticket-inner">
            <span class="ticket-face back">
              <span class="t-no">No.${c.no}</span>
              <span class="t-q">?</span>
              <span class="t-tap">แตะเพื่อเปิด</span>
            </span>
            <span class="ticket-face front">
              <span class="t-icon">${ICONS[c.icon]}</span>
              <span class="t-name">${c.title}</span>
              <span class="t-small">${c.sub}</span>
              <span class="t-check">${ICONS.check}</span>
            </span>
          </span>
        </button>`).join("")}
    </div>
    <button class="ticket-secret locked" id="secretTicket">
      <span class="s-lock">${ICONS.lock}</span>
      <span class="s-text"><b>Secret Coupon</b><small id="secretHint">เปิดแล้ว 0/4</small></span>
      <span class="s-glow"></span>
    </button>
  </div>`;
document.body.appendChild(ticketsEl);

const rewardEl = document.createElement("div");
rewardEl.className = "reward-overlay";
rewardEl.innerHTML = `<div class="reward-card" id="rewardCard"></div>`;
document.body.appendChild(rewardEl);
const rewardCard = rewardEl.querySelector("#rewardCard");

ticketsEl.querySelector(".t-close").addEventListener("click", (e) => { e.stopPropagation(); closeTickets(); });
ticketsEl.addEventListener("click", (e) => { if (e.target === ticketsEl) closeTickets(); });

function openTickets() {
  ticketsEl.classList.add("show");
  refreshTickets(false);
}
function closeTickets() { closeOverlay(ticketsEl); }

function refreshTickets(animateUnlock) {
  ticketsEl.querySelectorAll(".ticket").forEach((t) => t.classList.toggle("flipped", opened.has(t.dataset.id)));
  const n = opened.size;
  const sec = $("#secretTicket");
  $("#secretHint").textContent = n >= 4 ? "ปลดล็อคแล้ว แตะเลย" : `เปิดแล้ว ${n}/4`;
  if (n >= 4 && sec.classList.contains("locked")) {
    if (animateUnlock) {
      sec.classList.add("unlocking");
      setTimeout(() => {
        sec.querySelector(".s-lock").innerHTML = ICONS.unlock;
        sec.classList.remove("locked", "unlocking");
        sec.classList.add("ready");
        const r = sec.getBoundingClientRect();
        heartBurst(r.left + r.width / 2, r.top + r.height / 2, 26);
      }, 1100);
    } else {
      sec.querySelector(".s-lock").innerHTML = ICONS.unlock;
      sec.classList.remove("locked");
      sec.classList.add("ready");
    }
  }
}

ticketsEl.querySelectorAll(".ticket").forEach((t) => {
  t.addEventListener("click", (e) => {
    e.stopPropagation();
    const id = t.dataset.id;
    if (t.classList.contains("flipped")) { showReward(id); return; }
    t.classList.add("flipped");
    const r = t.getBoundingClientRect();
    heartBurst(r.left + r.width / 2, r.top + r.height / 2, 10);
    setTimeout(() => showReward(id), 800);
  });
});

$("#secretTicket").addEventListener("click", (e) => {
  e.stopPropagation();
  const sec = e.currentTarget;
  if (sec.classList.contains("locked")) {
    sec.classList.remove("nope"); void sec.offsetWidth; sec.classList.add("nope");
    return;
  }
  showReward("secret");
});

/* ---------- หน้ารางวัล ---------- */
let rewardTimers = [];
const later = (fn, ms) => rewardTimers.push(setTimeout(fn, ms));

function showReward(id) {
  rewardTimers.forEach(clearTimeout); rewardTimers = [];
  rewardCard.className = "reward-card scene-" + id;
  rewardCard.innerHTML = SCENES[id].html() + (id === "secret" ? "" : `<button class="pill reward-done">เก็บไว้เลย</button>`);
  rewardEl.classList.add("show");
  SCENES[id].run && SCENES[id].run();
  const done = rewardCard.querySelector(".reward-done");
  if (done) done.addEventListener("click", (e) => { e.stopPropagation(); closeReward(id, true); });
}

function closeReward(id, stash) {
  // "เก็บไว้เลย" = การ์ดหดตัวแล้วบินกลับเข้าไปในตั๋วใบนั้น
  const t = stash && ticketsEl.querySelector(`.ticket[data-id="${id}"]`);
  if (t) {
    const a = rewardCard.getBoundingClientRect(), b = t.getBoundingClientRect();
    rewardCard.style.setProperty("--sx", b.left + b.width / 2 - (a.left + a.width / 2) + "px");
    rewardCard.style.setProperty("--sy", b.top + b.height / 2 - (a.top + a.height / 2) + "px");
    t.classList.remove("stashed"); void t.offsetWidth;
    setTimeout(() => t.classList.add("stashed"), 380);
  }
  closeOverlay(rewardEl, t ? "stash" : null);
  rewardTimers.forEach(clearTimeout); rewardTimers = [];
  if (id && id !== "secret" && !opened.has(id)) {
    opened.add(id);
    store.set("hpny27-opened", [...opened]);
    setTimeout(() => refreshTickets(true), 500);
  }
}
rewardEl.addEventListener("click", (e) => {
  if (e.target === rewardEl) closeReward(rewardCard.className.replace(/.*scene-/, ""));
});

function burstFrom(el, n = 18) {
  const r = el.getBoundingClientRect();
  heartBurst(r.left + r.width / 2, r.top + r.height / 2, n);
}

/* ---------- ตัวการ์ตูน (โมจิ) ---------- */
const HEART_D = "M12 20.5s-7.6-4.6-9.4-9.4C1.2 7.6 3.4 4 7 4c2.1 0 3.6 1.1 5 3 1.4-1.9 2.9-3 5-3 3.6 0 5.8 3.6 4.4 7.1-1.8 4.8-9.4 9.4-9.4 9.4z";
const MOCHI = `
<svg class="mochi" viewBox="0 0 200 200" aria-hidden="true">
  <ellipse class="m-shadow" cx="100" cy="188" rx="56" ry="7" fill="rgba(60,20,50,.18)"/>
  <g class="m-body">
    <path d="M100 42c46 0 72 34 72 78 0 38-29 60-72 60s-72-22-72-60c0-44 26-78 72-78z" fill="#fff6f2" stroke="#f2c4cc" stroke-width="3"/>
    <path d="M70 58c8-6 18-9 30-9" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".9"/>
    <ellipse cx="56" cy="130" rx="14" ry="8.5" fill="#ffb1c6" opacity=".85"/>
    <ellipse cx="144" cy="130" rx="14" ry="8.5" fill="#ffb1c6" opacity=".85"/>
    <g class="m-brows" stroke="#7a5a6a" stroke-width="3" stroke-linecap="round" fill="none">
      <path d="M62 90q10-9 22-4"/><path d="M138 90q-10-9-22-4"/>
    </g>
    <g class="m-eyes">
      <g class="m-eye"><ellipse cx="76" cy="112" rx="11.5" ry="13.5" fill="#3b2a4a"/><circle class="m-shine" cx="80.5" cy="106" r="4.6" fill="#fff"/><circle cx="72" cy="118" r="2.2" fill="#fff"/></g>
      <g class="m-eye"><ellipse cx="124" cy="112" rx="11.5" ry="13.5" fill="#3b2a4a"/><circle class="m-shine" cx="128.5" cy="106" r="4.6" fill="#fff"/><circle cx="120" cy="118" r="2.2" fill="#fff"/></g>
    </g>
    <g class="m-happy" stroke="#3b2a4a" stroke-width="4" stroke-linecap="round" fill="none">
      <path d="M65 115q11-13 22 0"/><path d="M113 115q11-13 22 0"/>
    </g>
    <path class="m-mouth pout" d="M92 133q4 4.5 8 0q4 4.5 8 0" stroke="#3b2a4a" stroke-width="3" stroke-linecap="round" fill="none"/>
    <path class="m-mouth grin" d="M88 130q12 15 24 0z" fill="#ff7a9c" stroke="#3b2a4a" stroke-width="3" stroke-linejoin="round"/>
    <g class="m-tears" fill="#bfe3ff"><circle cx="62" cy="120" r="3"/><circle cx="138" cy="120" r="3"/></g>
    <g class="m-heart"><path transform="translate(84 136) scale(1.35)" d="${HEART_D}" fill="#ff6f9f" stroke="#e2507f" stroke-width="1.2"/></g>
    <ellipse cx="80" cy="162" rx="10" ry="8" fill="#fff6f2" stroke="#f2c4cc" stroke-width="3"/>
    <ellipse cx="120" cy="162" rx="10" ry="8" fill="#fff6f2" stroke="#f2c4cc" stroke-width="3"/>
  </g>
</svg>`;

/* ---------- ฉากแต่ละใบ ---------- */
const SCENES = {
  trip: {
    html: () => `
      <div class="plane-fly"><span>${ICONS.plane}</span></div>
      <p class="r-kicker">ได้รับคูปองแล้ว!</p>
      <div class="pass">
        <div class="pass-main">
          <p class="pass-label">BOARDING PASS · 2027</p>
          <h3>คูปองชวนเคนไปเที่ยว</h3>
          <div class="pass-route">
            <div><small>FROM</small><b>${CONFIG.herName}</b></div>
            <span class="pass-line">${ICONS.plane}</span>
            <div><small>TO</small><b>ที่ไหนก็ได้</b></div>
          </div>
          <div class="pass-route">
            <div><small>DATE</small><b>ทั้งปี 2027</b></div>
            <div><small>SEAT</small><b>ข้างๆ เคน</b></div>
          </div>
        </div>
        <div class="pass-stub"><small>ADMIT</small><b>1</b><small>ใบ</small></div>
        <div class="stamp">VALID<br>2027</div>
      </div>
      <p class="r-note">1 ใบ ใช้ได้ทั้งปี 2027 · ไว้ไปเที่ยวด้วยกันอีกนะ</p>`,
    run() {
      later(() => rewardCard.querySelector(".stamp").classList.add("slam"), 1500);
      later(() => { burstFrom(rewardCard.querySelector(".pass"), 20); }, 1700);
    },
  },

  power: {
    html: () => `
      <p class="r-kicker">กำลังชาร์จพลังใจ...</p>
      <div class="battery">
        <div class="battery-fill"></div>
        <span class="battery-bolt">${ICONS.bolt}</span>
        <span class="battery-pct">0%</span>
      </div>
      <h3 class="r-big">ยินดีด้วย!</h3>
      <p class="r-text">ได้รับพลังใจ <b>100%</b> ใช้ได้ทั้งปี</p>
      <p class="r-note">หมดเมื่อไหร่ ทักมาเติมได้ตลอดนะ</p>`,
    run() {
      const fill = rewardCard.querySelector(".battery-fill"), pct = rewardCard.querySelector(".battery-pct");
      const bat = rewardCard.querySelector(".battery"), kick = rewardCard.querySelector(".r-kicker");
      const t0 = performance.now(), dur = 2200;
      const step = (t) => {
        if (!rewardEl.classList.contains("show")) return;
        const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        fill.style.width = e * 100 + "%";
        pct.textContent = Math.round(e * 100) + "%";
        if (Math.random() < 0.25) {
          const r = bat.getBoundingClientRect();
          heartBurst(r.left + r.width * e, r.top + r.height / 2, 1);
        }
        if (k < 1) requestAnimationFrame(step);
        else {
          bat.classList.add("full");
          kick.textContent = "ชาร์จเต็มแล้ว!";
          rewardCard.classList.add("charged");
          burstFrom(bat, 26);
        }
      };
      later(() => requestAnimationFrame(step), 500);
    },
  },

  food: {
    html: () => `
      <p class="r-kicker">มีของขวัญมาส่ง!</p>
      <div class="food-stage">
        <div class="giftbox">
          <div class="gift-lid"><span class="gift-bow">${ICONS.gift}</span></div>
          <div class="gift-body"></div>
        </div>
        <div class="voucher">
          <div class="voucher-left">
            <p class="pass-label">GIFT VOUCHER</p>
            <h3>ปีนี้ไปกินหมูกระทะกันนะ<br>เคนเลี้ยงเอง</h3>
            <p class="v-detail">หมูกระทะหรือชาบู 1 มื้อ<br>ร้านไหนก็ด้ายยยยย</p>
            <div class="barcode"></div>
            <small class="v-code">NO. MOOKATA-2027 · มูลค่า: ไม่อั้น</small>
          </div>
          <div class="voucher-right">
            <span class="v-pot">${ICONS.pot}</span>
            <b>1</b><small>มื้อ</small>
          </div>
        </div>
      </div>
      <p class="r-note">แคปหน้าจอเก็บไว้ แล้วเอามายื่นเคนได้เลย</p>`,
    run() {
      const box = rewardCard.querySelector(".giftbox");
      box.classList.add("shake");
      later(() => box.classList.add("open"), 1300);
      later(() => { rewardCard.querySelector(".voucher").classList.add("show"); }, 1700);
      later(() => burstFrom(rewardCard.querySelector(".voucher"), 22), 2100);
    },
  },

  smile: {
    html: () => `
      <h3 class="r-big">ใจฟูยัง?</h3>
      <p class="r-text">ถ้าฟูแล้วยิ้มหน่อยดิ</p>
      <div class="fu-meter">
        <svg viewBox="0 0 24 24">
          <defs><clipPath id="fuClip"><path d="${HEART_D}"/></clipPath></defs>
          <g clip-path="url(#fuClip)">
            <rect x="0" y="0" width="24" height="24" fill="#ffe0ea"/>
            <rect class="fu-level" x="0" y="0" width="24" height="24" fill="#ff6f9f"/>
          </g>
          <path d="${HEART_D}" fill="none" stroke="#e2507f" stroke-width="1"/>
        </svg>
        <span class="fu-pct">0%</span>
      </div>
      <p class="r-note fu-hint">กดปุ่มด้านล่างรัวๆ ให้ใจฟูเต็มร้อย</p>
      <div class="react-row">
        <button class="react" data-r="smile"><i>${ICONS.smile}</i><span>ยิ้มให้</span></button>
        <button class="react" data-r="heart"><i>${ICONS.heart}</i><span>ใจฟู</span></button>
        <button class="react" data-r="sparkle"><i>${ICONS.sparkle}</i><span>ฟูสุดๆ</span></button>
      </div>
      <p class="fu-done">ฟูเต็มร้อย! เห็นยิ้มแล้วนะ<br>เคนก็ยิ้มอยู่เหมือนกัน</p>
      <div class="react-stream"></div>`,
    run() {
      let fu = 0;
      const level = rewardCard.querySelector(".fu-level"), pct = rewardCard.querySelector(".fu-pct");
      const stream = rewardCard.querySelector(".react-stream");
      level.style.transform = "translateY(24px)";
      rewardCard.querySelectorAll(".react").forEach((b) => {
        b.addEventListener("click", (e) => {
          e.stopPropagation();
          b.classList.remove("boing"); void b.offsetWidth; b.classList.add("boing");
          // ไอคอนลอยขึ้นแบบไลฟ์สด
          for (let i = 0; i < 3; i++) {
            const f = document.createElement("span");
            f.className = "react-float r-" + b.dataset.r;
            f.innerHTML = ICONS[b.dataset.r];
            const br = b.getBoundingClientRect(), cr = rewardCard.getBoundingClientRect();
            f.style.left = br.left - cr.left + br.width / 2 + (Math.random() - 0.5) * 30 + "px";
            f.style.top = br.top - cr.top + "px";
            f.style.setProperty("--dx", (Math.random() - 0.5) * 80 + "px");
            f.style.animationDelay = i * 0.08 + "s";
            stream.appendChild(f);
            setTimeout(() => f.remove(), 1800);
          }
          if (fu < 100) {
            fu = Math.min(100, fu + 10);
            level.style.transform = `translateY(${24 * (1 - fu / 100)}px)`;
            pct.textContent = fu + "%";
            if (fu === 100) {
              rewardCard.classList.add("fu-full");
              burstFrom(rewardCard.querySelector(".fu-meter"), 30);
            }
          }
        });
      });
    },
  },

  secret: {
    html: () => `
      <button class="t-close r-close" aria-label="ปิด">${ICONS.x}</button>
      <p class="pass-label gold">${ICONS.star}<span>SECRET COUPON</span>${ICONS.star}</p>
      <div class="mochi-wrap">${MOCHI}</div>
      <h3 class="secret-title">${fill(CONFIG.secretTitle)}</h3>
      <p class="secret-msg">${fill(CONFIG.secretMessage).replace(/\n/g, "<br>")}</p>
      <div class="answer-row">
        <button class="pill" data-a="yes">ตกลง</button>
        <button class="pill ghost" data-a="no">ไม่ตกลง</button>
      </div>
      <div class="confirm">
        <p>ยืนยันคำตอบ "<b class="c-ans"></b>" นะ?</p>
        <div class="answer-row">
          <button class="pill small" data-c="ok">ยืนยัน</button>
          <button class="pill ghost small" data-c="back">ขอคิดอีกที</button>
        </div>
      </div>
      <p class="answer-result"></p>`,
    run() {
      const card = rewardCard;
      const mochi = card.querySelector(".mochi");
      const confirmBox = card.querySelector(".confirm");
      const row = card.querySelector(".answer-row");
      let pending = null;
      card.querySelector(".r-close").addEventListener("click", (e) => { e.stopPropagation(); closeReward("secret"); });
      row.querySelectorAll("[data-a]").forEach((b) => b.addEventListener("click", (e) => {
        e.stopPropagation();
        pending = b.dataset.a;
        confirmBox.querySelector(".c-ans").textContent = pending === "yes" ? "ตกลง" : "ไม่ตกลง";
        card.classList.add("confirming");
      }));
      confirmBox.querySelector('[data-c="back"]').addEventListener("click", (e) => {
        e.stopPropagation(); card.classList.remove("confirming"); pending = null;
      });
      confirmBox.querySelector('[data-c="ok"]').addEventListener("click", (e) => {
        e.stopPropagation();
        if (!pending) return;
        const ans = pending;
        card.classList.remove("confirming");
        card.classList.add("answered", "ans-" + ans);
        sendAnswer(ans);
        store.set("hpny27-answer", ans);
        const res = card.querySelector(".answer-result");
        if (ans === "yes") {
          mochi.classList.add("happy");
          res.innerHTML = "เย้! ตั้งแต่วันนี้ฝากเนื้อฝากตัวด้วยนะครับ";
          burstFrom(mochi, 34);
          later(() => burstFrom(mochi, 24), 500);
          later(() => burstFrom(mochi, 24), 1000);
          finale();
        } else {
          mochi.classList.add("okay");
          res.innerHTML = "ไม่เป็นไรเลยนะ ขอบคุณที่บอกตรงๆ<br>เรายังคุยกันเหมือนเดิมนะ";
        }
        const close = document.createElement("button");
        close.className = "pill ghost reward-done";
        close.textContent = "ปิด";
        close.addEventListener("click", (ev) => { ev.stopPropagation(); closeReward("secret"); });
        card.appendChild(close);
      });
    },
  },
};

/* ---------- ส่งคำตอบ → Vercel function → Discord ---------- */
async function sendAnswer(answer) {
  const body = JSON.stringify({ answer, test: IS_TEST });
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fetch(CONFIG.answerEndpoint, {
        method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true,
      });
      if (r.ok) return true;
    } catch {}
    await new Promise((res) => setTimeout(res, 1500));
  }
  return false;
}
