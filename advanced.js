/* ============================================================
   ADVANCED LAYER (v4)
   Loaded after script.js. Uses its globals: CONFIG, BIRTHDAY,
   showToast(), confetti(), startFireworks(). Every module is
   wrapped so one failure can never break the surprise.
   ============================================================ */
(() => {
  "use strict";

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lowEnd = (navigator.hardwareConcurrency || 4) <= 4;
  const $ = (id) => document.getElementById(id);
  const safe = (name, fn) => { try { fn(); } catch (err) { console.warn(`[advanced:${name}]`, err); } };
  const pad = (n) => String(n).padStart(2, "0");
  const DAY = 86400000;
  const TARGET = new Date(BIRTHDAY.startsAt).getTime();      // 1 Jan 2027, 00:00 IST — static

  /* ==========================================================
     1. COUNTDOWN to the static birthday (1 January 2027)
     ========================================================== */
  safe("countdown", () => {
    const box = $("countdown"), title = $("countdownTitle");
    const els = { d: $("cdDays"), h: $("cdHours"), m: $("cdMins"), s: $("cdSecs") };
    if (!box) return;
    let celebrated = false;

    const tick = () => {
      const now = Date.now(), diff = TARGET - now;
      box.classList.remove("is-today", "is-past");
      if (diff > 0) {
        title.textContent = `🎂 ${BIRTHDAY.hiShort} में`;
        els.d.textContent = Math.floor(diff / DAY);
        els.h.textContent = pad(Math.floor(diff / 3600000) % 24);
        els.m.textContent = pad(Math.floor(diff / 60000) % 60);
        els.s.textContent = pad(Math.floor(diff / 1000) % 60);
      } else if (now < TARGET + DAY) {
        box.classList.add("is-today");
        title.textContent = `🎉 आज वो दिन है — ${BIRTHDAY.hiShort}! 🎂`;
        if (!celebrated && !reduceMotion) { celebrated = true; setTimeout(() => confetti(36), 600); }
      } else {
        box.classList.add("is-past");
        title.textContent = `💜 ${BIRTHDAY.hiShort} की मीठी यादें`;
      }
    };
    tick();
    setInterval(() => { if (!document.hidden && $("welcome")?.classList.contains("active")) tick(); }, 1000);
  });

  /* "Next birthday" line on the finale screen */
  safe("nextBirthday", () => {
    const el = $("nextBday");
    if (!el) return;
    const render = () => {
      const now = Date.now();
      let year = BIRTHDAY.year, t = TARGET;
      while (t <= now) { year++; t = new Date(`${year}-01-01T00:00:00+05:30`).getTime(); }
      const days = Math.ceil((t - now) / DAY);
      el.textContent = year === BIRTHDAY.year
        ? `🎈 जन्मदिन (1 जनवरी ${year}) में सिर्फ़ ${days} दिन बाकी!`
        : `🎂 अगला जन्मदिन · 1 जनवरी ${year} · ${days} दिन बाद`;
    };
    render();
    setInterval(render, 60000);
  });

  /* ==========================================================
     2. LIVE STARFIELD  (parallax on pointer / phone tilt,
        shooting stars, slowly rising hearts)
     ========================================================== */
  safe("starfield", () => {
    const c = document.createElement("canvas");
    c.className = "fx-bg"; c.setAttribute("aria-hidden", "true");
    document.body.prepend(c);
    const ctx = c.getContext("2d");
    let W = 0, H = 0, dpr = 1, raf = 0, last = 0;
    let stars = [], hearts = [], shoots = [];
    let px = 0, py = 0, tx = 0, ty = 0;

    const rand = (a, b) => a + Math.random() * (b - a);
    const newHeart = (initial) => ({ x: Math.random(), y: initial ? Math.random() : 1.1, s: rand(6, 15), sp: rand(.015, .04), ph: rand(0, 6.28), a: rand(.05, .16) });
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function build() {
      stars = Array.from({ length: lowEnd ? 55 : 110 }, () => ({
        x: Math.random(), y: Math.random(), z: rand(.25, 1), r: rand(.35, 1.5), tw: rand(0, 6.28), sp: rand(.6, 1.8),
        hue: Math.random() < .25 ? 330 : Math.random() < .5 ? 270 : 215,
      }));
      hearts = Array.from({ length: lowEnd ? 4 : 8 }, () => newHeart(true));
    }
    function heartPath(x, y, s) {
      ctx.beginPath();
      ctx.moveTo(x, y + s * .35);
      ctx.bezierCurveTo(x - s * .9, y - s * .2, x - s * .5, y - s * .95, x, y - s * .45);
      ctx.bezierCurveTo(x + s * .5, y - s * .95, x + s * .9, y - s * .2, x, y + s * .35);
      ctx.fill();
    }
    function frame(t) {
      raf = requestAnimationFrame(frame);
      if (t - last < (lowEnd ? 40 : 22)) return;           // ~25–45 fps cap, easy on phones
      const dt = Math.min((t - last) / 16.7, 3); last = t;
      px += (tx - px) * .06; py += (ty - py) * .06;
      ctx.clearRect(0, 0, W, H);

      for (const s of stars) {
        s.tw += .02 * s.sp * dt;
        const a = .35 + .65 * (.5 + .5 * Math.sin(s.tw));
        const x = s.x * W + px * 26 * s.z, y = s.y * H + py * 26 * s.z;
        ctx.globalAlpha = a * s.z;
        ctx.fillStyle = `hsl(${s.hue} 90% 85%)`;
        ctx.beginPath(); ctx.arc(x, y, s.r * s.z + .2, 0, 6.283); ctx.fill();
      }
      ctx.fillStyle = "#ff8ec7";
      for (const h of hearts) {
        h.y -= h.sp * .01 * dt; h.ph += .012 * dt;
        if (h.y < -.1) Object.assign(h, newHeart(false));
        ctx.globalAlpha = h.a;
        heartPath(h.x * W + Math.sin(h.ph) * 22 + px * 40, h.y * H + py * 40, h.s);
      }
      if (shoots.length < 2 && Math.random() < .004 * dt) {
        shoots.push({ x: rand(.2, 1) * W, y: rand(0, .4) * H, vx: -rand(7, 11), vy: rand(3, 5), life: 1 });
      }
      for (let i = shoots.length - 1; i >= 0; i--) {
        const s = shoots[i];
        s.x += s.vx * dt; s.y += s.vy * dt; s.life -= .022 * dt;
        if (s.life <= 0) { shoots.splice(i, 1); continue; }
        const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 9, s.y - s.vy * 9);
        g.addColorStop(0, `rgba(255,236,250,${s.life})`); g.addColorStop(1, "rgba(255,142,199,0)");
        ctx.globalAlpha = 1; ctx.strokeStyle = g; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 9, s.y - s.vy * 9); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    function start() { if (!raf && !reduceMotion) { last = 0; raf = requestAnimationFrame(frame); } }
    function stop() { cancelAnimationFrame(raf); raf = 0; }

    resize(); build();
    if (reduceMotion) { frame(100); stop(); }              // one calm still frame
    else start();
    addEventListener("resize", () => { resize(); if (reduceMotion) frame(100), stop(); });
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
    addEventListener("pointermove", (e) => { tx = (e.clientX / W - .5) * 2; ty = (e.clientY / H - .5) * 2; }, { passive: true });
    addEventListener("deviceorientation", (e) => {          // Android/desktop; iOS needs a permission prompt, so it simply skips
      if (e.gamma == null) return;
      tx = Math.max(-1, Math.min(1, e.gamma / 30)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
    }, { passive: true });
  });

  /* ==========================================================
     3. SPARKLE TRAIL under finger / cursor
     ========================================================== */
  safe("trail", () => {
    if (reduceMotion) return;
    const glyphs = ["✦", "✧", "♥", "✨", "·"];
    let lastT = 0, alive = 0;
    addEventListener("pointermove", (e) => {
      const now = performance.now();
      if (now - lastT < 60 || alive > 30) return;
      lastT = now; alive++;
      const s = document.createElement("span");
      s.className = "trail-spark";
      s.textContent = glyphs[(Math.random() * glyphs.length) | 0];
      s.style.left = e.clientX + "px"; s.style.top = e.clientY + "px";
      s.style.setProperty("--tx", (Math.random() * 36 - 18) + "px");
      s.style.setProperty("--ty", (14 + Math.random() * 30) + "px");
      s.style.setProperty("--rot", (Math.random() * 120 - 60) + "deg");
      s.style.fontSize = (9 + Math.random() * 10) + "px";
      document.body.appendChild(s);
      setTimeout(() => { s.remove(); alive--; }, 900);
    }, { passive: true });
  });

  /* ==========================================================
     4. 3D TILT on cards (mouse / pen only — never fights touch scroll)
     ========================================================== */
  safe("tilt", () => {
    if (reduceMotion) return;
    const sel = ".retro-window, .letter-card, .reel-shayari-paper, .wc-preview, .countdown, .jyoti-photo-wrap";
    document.querySelectorAll(sel).forEach((el) => {
      el.setAttribute("data-tilt", "");
      el.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        const r = el.getBoundingClientRect();
        const nx = ((e.clientX - r.left) / r.width - .5) * 2, ny = ((e.clientY - r.top) / r.height - .5) * 2;
        const mag = Math.min(1, Math.hypot(nx, ny));
        el.style.rotate = `${ny.toFixed(3)} ${(-nx).toFixed(3)} 0 ${(mag * 5).toFixed(2)}deg`;
      });
      el.addEventListener("pointerleave", () => { el.style.rotate = "none"; });
    });
  });

  /* ==========================================================
     5. FIREWORKS 2.0 — rockets with trails, heart / ring / willow /
        peony bursts. Replaces the old plain firework (startFireworks).
     ========================================================== */
  safe("fireworks", () => {
    const cv = document.createElement("canvas");
    cv.className = "fx-fireworks"; cv.setAttribute("aria-hidden", "true");
    document.body.appendChild(cv);
    const ctx = cv.getContext("2d");
    let W = 0, H = 0, dpr = 1, raf = 0, endAt = 0, nextLaunch = 0, launched = 0;
    const rockets = [], parts = [];
    const MAX = lowEnd ? 420 : 800;
    const PALETTE = [330, 285, 45, 195, 350, 160];
    const rand = (a, b) => a + Math.random() * (b - a);

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize(); addEventListener("resize", resize);

    function launch(kind) {
      rockets.push({ x: rand(.15, .85) * W, y: H + 8, ty: rand(.14, .42) * H, sp: rand(11, 14), hue: kind === "heart" ? 335 : PALETTE[(Math.random() * PALETTE.length) | 0], kind });
    }
    function add(x, y, vx, vy, hue, o = {}) {
      if (parts.length > MAX) return;
      parts.push({ x, y, vx, vy, hue, life: 1, decay: o.decay ?? rand(.009, .016), fr: o.fr ?? .985, g: o.g ?? .035, r: o.r ?? rand(1.2, 2.2), crackle: !!o.crackle, l: o.l ?? 62 });
    }
    function explode(r) {
      const kind = r.kind || ["peony", "ring", "willow", "peony", "heart"][(Math.random() * 5) | 0];
      const { x, y, hue } = r;
      if (kind === "heart") {
        const n = lowEnd ? 60 : 90, k = rand(.26, .3);
        for (let i = 0; i < n; i++) {
          const t = (i / n) * 6.2832;
          const hx = 16 * Math.sin(t) ** 3, hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          add(x, y, hx * k, hy * k, 335 + rand(-8, 12), { g: .012, fr: .975, decay: .0085, r: 2.1, l: 68 });
        }
      } else if (kind === "ring") {
        const n = 56, sp = rand(3.2, 4.2);
        for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832; add(x, y, Math.cos(a) * sp, Math.sin(a) * sp, hue, { g: .02, fr: .978 }); }
        for (let i = 0; i < 28; i++) { const a = (i / 28) * 6.2832; add(x, y, Math.cos(a) * sp * .5, Math.sin(a) * sp * .5, hue + 30, { g: .02, fr: .978 }); }
      } else if (kind === "willow") {
        for (let i = 0; i < 70; i++) { const a = rand(0, 6.2832), sp = rand(1.2, 4.2); add(x, y, Math.cos(a) * sp, Math.sin(a) * sp, 42, { g: .06, fr: .985, decay: .006, r: 1.5, l: 70 }); }
      } else {
        const n = lowEnd ? 50 : 76;
        for (let i = 0; i < n; i++) { const a = rand(0, 6.2832), sp = rand(1.2, 5); add(x, y, Math.cos(a) * sp, Math.sin(a) * sp, hue + rand(-12, 12), { crackle: Math.random() < .18 }); }
      }
    }
    function loop() {
      // fade previous frame -> glowing trails
      ctx.globalCompositeOperation = "destination-out"; ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      const now = performance.now();
      if (now < endAt && now > nextLaunch) {
        launch(launched === 1 ? "heart" : undefined);                 // 2nd rocket is always a heart
        launched++; nextLaunch = now + rand(420, 880);
      }
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.y -= r.sp; r.sp *= .985;
        ctx.fillStyle = `hsl(${r.hue} 100% 80%)`; ctx.beginPath(); ctx.arc(r.x, r.y, 2.4, 0, 6.283); ctx.fill();
        if (Math.random() < .8) add(r.x, r.y, rand(-.3, .3), rand(.4, 1.2), 40, { decay: .05, g: .01, r: 1.1, l: 80 });   // spark tail
        if (r.y <= r.ty || r.sp < 2) { explode(r); rockets.splice(i, 1); }
      }
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.vx *= p.fr; p.vy = p.vy * p.fr + p.g; p.x += p.vx; p.y += p.vy; p.life -= p.decay;
        if (p.life <= 0) {
          if (p.crackle) for (let k = 0; k < 3; k++) add(p.x, p.y, rand(-1.4, 1.4), rand(-1.4, 1.4), 50, { decay: .06, r: 1, g: .02, l: 85 });
          parts.splice(i, 1); continue;
        }
        ctx.globalAlpha = Math.min(1, p.life * 1.3);
        ctx.fillStyle = `hsl(${p.hue} 100% ${p.l}%)`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (now < endAt || rockets.length || parts.length) raf = requestAnimationFrame(loop);
      else { ctx.globalCompositeOperation = "source-over"; ctx.clearRect(0, 0, W, H); raf = 0; }
    }
    // Replaces the original function used by script.js (global function declaration -> window property).
    window.startFireworks = function startFireworks(duration = 6000) {
      if (reduceMotion) return;
      endAt = performance.now() + duration; nextLaunch = 0; launched = 0;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    // One heart-shaped burst on demand (press H on a laptop, or call fireHeart()).
    window.fireHeart = function fireHeart() {
      if (reduceMotion) return;
      launch("heart");
      if (!raf) raf = requestAnimationFrame(loop);
    };
  });

  /* ==========================================================
     6. WISH CARD MAKER — draws a 1080×1350 card on <canvas>,
        saves as PNG / shares via the phone's share sheet
     ========================================================== */
  safe("wishcard", () => {
    const canvas = $("wcCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    const input = $("wcText"), count = $("wcCount"), photoBox = $("wcPhoto");
    const KEY = "bday_wishcard_v1";
    const THEMES = {
      violet: { bg1: "#3a1d63", bg2: "#120a22", accent: "#ff8ec7", soft: "#ffd6ef", glow: "#b69aff" },
      rose:   { bg1: "#6b1f4a", bg2: "#1f0a17", accent: "#ff9fbd", soft: "#ffe0ea", glow: "#ff6fa3" },
      gold:   { bg1: "#4a3410", bg2: "#140d05", accent: "#ffd27a", soft: "#fff1cc", glow: "#ffb347" },
      aqua:   { bg1: "#0f4a5c", bg2: "#06141c", accent: "#8be9ff", soft: "#dcf8ff", glow: "#4fd1c5" },
    };
    const DEFAULT_TEXT =
  "प्यारी ज्योति भाभी जी, आपकी जिंदगी खुशियों, अच्छे स्वास्थ्य, प्यार और खूबसूरत यादों से भरी रहे! आपके हर सपने को नई उड़ान मिले! ❤️";
    const SERIF = `"Playfair Display", Georgia, "Noto Serif Devanagari", serif`;
    const SANS = `"DM Sans", "Noto Sans Devanagari", "Mukta", "Nirmala UI", "Mangal", system-ui, sans-serif`;

    const state = { text: DEFAULT_TEXT, theme: "violet", photo: true };
    try { Object.assign(state, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch {}
    if (!THEMES[state.theme]) state.theme = "violet";

    const photo = new Image(); let photoReady = false;
    photo.onload = () => { photoReady = true; schedule(); };
    photo.src = "assets/jyoti-original.webp";

    // deterministic PRNG so the bokeh never "jumps" between redraws
    const seeded = (seed) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    const star4 = (x, y, s) => {
      ctx.beginPath();
      ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s, y); ctx.quadraticCurveTo(x, y, x, y + s);
      ctx.quadraticCurveTo(x, y, x - s, y); ctx.quadraticCurveTo(x, y, x, y - s); ctx.fill();
    };
    const wrap = (text, maxW) => {
      const out = [];
      text.split(/\n/).forEach((para) => {
        let line = "";
        para.split(/\s+/).filter(Boolean).forEach((w) => {
          const t = line ? line + " " + w : w;
          if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
        });
        out.push(line);
      });
      return out;
    };
    const spaced = (txt, x, y, px) => {                    // letter-spaced text without relying on ctx.letterSpacing
      const chars = [...txt]; const widths = chars.map((ch) => ctx.measureText(ch).width + px);
      let cx = x - widths.reduce((a, b) => a + b, 0) / 2;
      ctx.textAlign = "left";
      chars.forEach((ch, i) => { ctx.fillText(ch, cx, y); cx += widths[i]; });
      ctx.textAlign = "center";
    };

    function draw() {
      const t = THEMES[state.theme], rnd = seeded(2027 + state.theme.length * 7);
      ctx.clearRect(0, 0, W, H);
      // background
      let g = ctx.createLinearGradient(0, 0, W * .5, H); g.addColorStop(0, t.bg1); g.addColorStop(1, t.bg2);
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      g = ctx.createRadialGradient(W / 2, 400, 40, W / 2, 400, 640); g.addColorStop(0, t.glow + "66"); g.addColorStop(1, t.glow + "00");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // bokeh + sparkles
      for (let i = 0; i < 26; i++) {
        const x = rnd() * W, y = rnd() * H, r = 14 + rnd() * 54;
        ctx.fillStyle = (i % 2 ? t.accent : t.glow) + (8 + ((rnd() * 10) | 0)).toString(16).padStart(2, "0");
        ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
      }
      ctx.fillStyle = t.soft;
      for (let i = 0; i < 34; i++) { ctx.globalAlpha = .25 + rnd() * .6; star4(rnd() * W, rnd() * H, 5 + rnd() * 13); }
      ctx.globalAlpha = 1;
      // frame
      g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, t.accent); g.addColorStop(1, t.glow);
      ctx.strokeStyle = g; ctx.globalAlpha = .55; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(36, 36, W - 72, H - 72, 44); ctx.stroke(); ctx.globalAlpha = 1;

      ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
      // top line
      ctx.fillStyle = t.soft; ctx.font = `700 30px ${SANS}`;
      spaced(`✦  ${BIRTHDAY.enShort.toUpperCase()}  ✦`, W / 2, 118, 7);
      // photo / emoji medallion
      const cx = W / 2, cy = 390, R = 190;
      g = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R); g.addColorStop(0, t.accent); g.addColorStop(1, t.glow);
      ctx.save(); ctx.shadowColor = t.glow; ctx.shadowBlur = 70;
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R + 14, 0, 6.283); ctx.fill(); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.283); ctx.clip();
      if (state.photo && photoReady) {
        const s = Math.max(2 * R / photo.naturalWidth, 2 * R / photo.naturalHeight);
        const w = photo.naturalWidth * s, h = photo.naturalHeight * s;
        ctx.drawImage(photo, cx - w / 2, cy - h / 2 - 8, w, h);
      } else {
        ctx.fillStyle = t.bg2; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
        ctx.font = `200px ${SANS}`; ctx.textBaseline = "middle"; ctx.fillStyle = "#fff"; ctx.fillText("🎂", cx, cy + 10); ctx.textBaseline = "alphabetic";
      }
      ctx.restore();
      // titles
      ctx.fillStyle = "#fff"; ctx.font = `800 100px ${SERIF}`; ctx.fillText("Happy Birthday", W / 2, 700);
      g = ctx.createLinearGradient(W * .25, 0, W * .75, 0); g.addColorStop(0, t.accent); g.addColorStop(.5, t.soft); g.addColorStop(1, t.glow);
      ctx.fillStyle = g; ctx.font = `700 86px ${SERIF}`; ctx.fillText(CONFIG.name, W / 2, 805);
      ctx.fillStyle = t.soft; ctx.globalAlpha = .9; ctx.font = `500 32px ${SANS}`;
      ctx.fillText(`${BIRTHDAY.hi}`, W / 2, 866); ctx.globalAlpha = 1;
      // ornament
      ctx.fillStyle = t.accent; star4(W / 2, 925, 16); ctx.globalAlpha = .6; star4(W / 2 - 60, 925, 8); star4(W / 2 + 60, 925, 8); ctx.globalAlpha = 1;
      // wish text (auto-fit)
      const text = (state.text || "").trim() || DEFAULT_TEXT;
      let size = 58, lines;
      for (; size >= 36; size -= 2) { ctx.font = `600 ${size}px ${SANS}`; lines = wrap(text, 850); if (lines.length * size * 1.42 <= 270) break; }
      ctx.fillStyle = "#fff"; ctx.font = `600 ${size}px ${SANS}`;
      const lh = size * 1.42, y0 = 1010 + (270 - lines.length * lh) / 2 + size * .8;
      lines.slice(0, 7).forEach((ln, i) => ctx.fillText(ln, W / 2, y0 + i * lh));
      // footer
      ctx.fillStyle = t.soft; ctx.globalAlpha = .75; ctx.font = `500 28px ${SANS}`;
      ctx.fillText("Made with ♥ · Happy New Year 2027", W / 2, H - 78); ctx.globalAlpha = 1;
    }

    let pending = 0;
    function schedule() { if (pending) return; pending = requestAnimationFrame(() => { pending = 0; draw(); }); }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {} }

    // inputs
    input.value = state.text; count.textContent = `${[...state.text].length}/140`;
    photoBox.checked = !!state.photo;
    input.addEventListener("input", () => { state.text = input.value; count.textContent = `${[...input.value].length}/140`; save(); schedule(); });
    photoBox.addEventListener("change", () => { state.photo = photoBox.checked; save(); schedule(); });
    const themeBtns = [...document.querySelectorAll(".wc-theme")];
    const paintTheme = () => themeBtns.forEach((b) => { const on = b.dataset.theme === state.theme; b.classList.toggle("active", on); b.setAttribute("aria-checked", String(on)); });
    themeBtns.forEach((b) => b.addEventListener("click", () => { state.theme = b.dataset.theme; paintTheme(); save(); schedule(); }));
    paintTheme();
    const chips = $("wcChips");
    (CONFIG.wishes || []).slice(0, 5).forEach((w) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "wc-chip"; b.textContent = w;
      b.addEventListener("click", () => { input.value = state.text = w; count.textContent = `${[...w].length}/140`; save(); schedule(); });
      chips.appendChild(b);
    });

    // export
    const toBlob = () => new Promise((res, rej) => { try { canvas.toBlob((b) => (b ? res(b) : rej(new Error("empty"))), "image/png"); } catch (e) { rej(e); } });
    const fileName = `birthday-card-${BIRTHDAY.iso}.png`;
    $("wcDownload").addEventListener("click", async () => {
      draw();
      try {
        const blob = await toBlob(), url = URL.createObjectURL(blob), a = document.createElement("a");
        a.href = url; a.download = fileName; document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        showToast("कार्ड सेव हो गया! अब स्टेटस पर लगाइए 💜"); confetti(30);
      } catch { showToast("फोटो वाला कार्ड सेव नहीं हुआ — ‘फोटो’ बंद करके दोबारा कोशिश कीजिए।"); }
    });
    $("wcShare").addEventListener("click", async () => {
      draw();
      const text = `जन्मदिन मुबारक! 🎂 ${BIRTHDAY.hiShort} 💜`;
      try {
        const blob = await toBlob(), file = new File([blob], fileName, { type: "image/png" });
        if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: "Birthday Wish Card", text }); return; }
        if (navigator.share) { await navigator.share({ title: "Birthday Wish Card", text, url: location.href }); return; }
        $("wcDownload").click();
      } catch (err) { if (err?.name !== "AbortError") showToast("शेयर नहीं हो पाया — पहले ‘कार्ड सेव करें’ दबाइए।"); }
    });

    // draw once fonts are ready (don't block if offline)
    const fontsReady = Promise.race([
      Promise.all([document.fonts.load(`800 100px "Playfair Display"`), document.fonts.load(`600 40px "DM Sans"`)]),
      new Promise((r) => setTimeout(r, 1800)),
    ]).catch(() => {});
    fontsReady.then(draw);
    draw();
  });

  /* ==========================================================
     7. SMALL PRO TOUCHES: wake-lock, haptics, online/offline,
        PWA install state
     ========================================================== */
  safe("wakelock", () => {
    if (!("wakeLock" in navigator)) return;
    let lock = null, wanted = false;
    const grab = async () => { try { lock = await navigator.wakeLock.request("screen"); lock.addEventListener("release", () => (lock = null)); } catch {} };
    $("startBtn")?.addEventListener("click", () => { wanted = true; grab(); }, { once: true });   // needs a user gesture
    document.addEventListener("visibilitychange", () => { if (!document.hidden && wanted && lock === null) grab(); });
  });

  safe("haptics", () => {
    document.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b || reduceMotion || !navigator.vibrate) return;
      navigator.vibrate(b.classList.contains("candle") || b.classList.contains("balloon") ? [14, 30, 18] : 10);
    }, { passive: true });
  });

  safe("network", () => {
    addEventListener("offline", () => showToast("📴 Offline hain — surprise phir bhi chalega 💜"));
    addEventListener("online", () => showToast("✅ Wapas online!"));
  });

  safe("shortcuts", () => {
    // Laptop shortcuts: M = music, F = fireworks, H = heart burst.
    addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || /input|textarea/i.test(e.target.tagName)) return;
      if (e.key === "m" || e.key === "M") $("musicToggle")?.click();
      if (e.key === "f" || e.key === "F") window.startFireworks?.(3500);
      if (e.key === "h" || e.key === "H") window.fireHeart?.();
    });
  });
})();
