// HEX // 01 — Studio Motion Choreography & Photorealistic Interaction Engine (Strict CSP, Zero innerHTML)
const FORMSPREE_ENDPOINT = '';
let lastRegisteredEmail = '';
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ==================== 1. MOBILE NAV & ADAPTIVE GLASS HEADER ====================
const mainNav = document.getElementById('main-nav');
const navProgress = document.getElementById('nav-progress');
const navLinks = document.getElementById('nav-links');
const menuBtn = document.getElementById('btn-menu');
if (menuBtn && navLinks) {
  menuBtn.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuBtn.setAttribute('aria-expanded', 'false');
  }));
}

const lightChapters = Array.from(document.querySelectorAll('.chapter-light'));
function updateNavThemeAndProgress() {
  if (navProgress) {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    navProgress.style.width = `${pct.toFixed(2)}%`;
  }
  if (mainNav && lightChapters.length) {
    const overLight = lightChapters.some(sec => {
      const r = sec.getBoundingClientRect();
      return r.top <= 42 && r.bottom >= 42;
    });
    mainNav.classList.toggle('nav-light', overLight);
  }
}
window.addEventListener('scroll', () => requestAnimationFrame(updateNavThemeAndProgress), { passive: true });
updateNavThemeAndProgress();

// ==================== 2. EDITORIAL SCROLL REVEALS & CHAPTER RAIL ====================
const revealEls = Array.from(document.querySelectorAll('.reveal, .mask-reveal'));
const revObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('in');
    revObs.unobserve(entry.target);
  });
}, { threshold: 0.1 });
revealEls.forEach(el => revObs.observe(el));

// Also reveal any skipped elements above viewport after anchor-jumping from navbar
function revealAboveViewport() {
  const vh = window.innerHeight || 900;
  revealEls.forEach(el => {
    if (!el.classList.contains('in') && el.getBoundingClientRect().top < vh * 0.95) {
      el.classList.add('in');
      revObs.unobserve(el);
    }
  });
}
window.addEventListener('hashchange', () => setTimeout(revealAboveViewport, 60));
window.addEventListener('scroll', () => requestAnimationFrame(revealAboveViewport), { passive: true });

// Trigger hero mask-reveal immediately on load for instant luxury entrance
window.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.hero-cinema .reveal, .hero-cinema .mask-reveal').forEach(el => el.classList.add('in'));
});

const railDots = Array.from(document.querySelectorAll('#chapter-rail .cr-dot'));
const railSections = railDots.map(d => document.getElementById(d.dataset.sec)).filter(Boolean);
if (railSections.length) {
  const secObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        railDots.forEach(d => d.classList.toggle('active', d.dataset.sec === id));
      }
    });
  }, { rootMargin: '-40% 0px -45% 0px', threshold: 0.05 });
  railSections.forEach(s => secObs.observe(s));
}

// ==================== 3. SPRING-INTERPOLATED (LERP) CINEMA HERO SCALE ====================
const cinemaFrame = document.getElementById('cinema-frame');
if (cinemaFrame && !REDUCED_MOTION) {
  let currentScale = 0.955;
  let targetScale = 0.955;
  let currentY = 12;
  let targetY = 12;

  function computeHeroTargets() {
    const rect = cinemaFrame.getBoundingClientRect();
    const vh = window.innerHeight || 900;
    const centerDist = Math.abs(rect.top + rect.height / 2 - vh / 2);
    const focus = Math.max(0, Math.min(1, 1 - centerDist / (vh * 0.95)));
    targetScale = 0.95 + focus * 0.05;
    targetY = (1 - focus) * 16;
  }

  window.addEventListener('scroll', computeHeroTargets, { passive: true });
  computeHeroTargets();

  function lerpLoop() {
    currentScale += (targetScale - currentScale) * 0.1;
    currentY += (targetY - currentY) * 0.1;
    cinemaFrame.style.transform = `translate3d(0, ${currentY.toFixed(2)}px, 0) scale(${currentScale.toFixed(4)})`;
    requestAnimationFrame(lerpLoop);
  }
  requestAnimationFrame(lerpLoop);
}

// ==================== 4. OVERHEAD STUDIO LIGHT SHEEN ON METAL SURFACES ====================
document.querySelectorAll('.bezel-chassis, .swatch-card').forEach(el => {
  el.addEventListener('mousemove', e => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--lx', `${(e.clientX - r.left).toFixed(1)}px`);
    el.style.setProperty('--ly', `${(e.clientY - r.top).toFixed(1)}px`);
  });
});

// ==================== 5. PHYSICAL DRAG-TO-DISSECT CURTAIN + AUTO-GLIDE INTRO ====================
(function initDissectionCurtain() {
  const stage = document.getElementById('curtain-stage');
  const range = document.getElementById('curtain-range');
  const overWrap = document.getElementById('curtain-over-wrap');
  const line = document.getElementById('curtain-line');
  const underImg = document.getElementById('curtain-under');
  const rightTag = document.getElementById('curtain-right-tag');
  if (!stage || !range || !overWrap || !line) return;

  let userTouched = false;
  function applySplit(pct) {
    const clamped = Math.max(4, Math.min(96, Number(pct) || 52));
    overWrap.style.clipPath = `inset(0 ${(100 - clamped).toFixed(1)}% 0 0)`;
    line.style.left = `${clamped.toFixed(1)}%`;
  }
  applySplit(range.value);

  range.addEventListener('pointerdown', () => { userTouched = true; });
  range.addEventListener('input', e => {
    userTouched = true;
    applySplit(e.target.value);
  });

  // One-time silky studio glide when scrolled into view so user sees it's draggable
  if (!REDUCED_MOTION) {
    const glideObs = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting || userTouched) return;
      glideObs.disconnect();
      const start = performance.now();
      const dur = 1800;
      function glide(now) {
        if (userTouched) return;
        const p = Math.min(1, (now - start) / dur);
        // Smooth wave 52 -> 34 -> 64 -> 52
        const v = 52 - Math.sin(p * Math.PI * 2) * 16 * (1 - p * 0.45);
        range.value = v.toFixed(1);
        applySplit(v);
        if (p < 1) requestAnimationFrame(glide);
      }
      requestAnimationFrame(glide);
    }, { threshold: 0.45 });
    glideObs.observe(stage);
  }

  // Optical crossfade when switching Blueprint / Exploded / Port Map
  document.querySelectorAll('#dissect-tabs .d-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#dissect-tabs .d-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      if (underImg && btn.dataset.img) {
        underImg.classList.add('fading');
        setTimeout(() => {
          underImg.src = btn.dataset.img;
          underImg.classList.remove('fading');
        }, 150);
      }
      if (rightTag && btn.dataset.lbl) rightTag.textContent = btn.dataset.lbl;
    });
  });
})();

// ==================== 6. REALISTIC MACRO INSTRUMENT 2.8" IPS SIMULATOR ====================
(function initInstrumentBezel() {
  const canvas = document.getElementById('ips-canvas');
  const modeTitle = document.getElementById('ips-mode-title');
  const readout = document.getElementById('ips-readout');
  const led = document.getElementById('ips-led');
  const actionBtn = document.getElementById('ips-action-btn');
  if (!canvas || !actionBtn) return;

  const ctx = canvas.getContext('2d');
  let mode = 'logic';
  let logicFixed = false;
  let psuTripped = false;
  let modIdx = 0;
  const MODS = [
    { name: 'HEX LORA / MESHTASTIC', addr: '0x50', info: 'SX1262 + PCA9536 · 868 MHz · RSSI -64 dBm' },
    { name: 'HEX CAN-FD / OBD-II', addr: '0x51', info: 'MCP2518FD + B0505S Iso · 500 kbps · 0 DTC' },
    { name: 'HEX POWER PROFILER', addr: '0x52', info: 'INA228 @ 0x45 · 0.1% Shunt · 14.2 µA' },
    { name: 'HEX GPS + BME680', addr: '0x53', info: '25×25 Patch · 11 Sats · 23.4°C · 44% RH' },
    { name: 'HEX THERMAL (NEW)', addr: '0x54', info: 'MLX90640 32×24 (0x33) · Hot Spot 68.4°C' },
    { name: 'HEX VISION (NEW)', addr: '0x55', info: 'Macro SPI Cam + Ring LED · AI Part ID' }
  ];
  let phase = 0;

  function syncUI() {
    if (mode === 'logic') {
      if (modeTitle) modeTitle.textContent = 'LOGIC ANALYZER · 1–75 MS/s (PIO)';
      if (led) led.classList.toggle('ok', logicFixed);
      if (readout) {
        readout.textContent = logicFixed
          ? 'CH0/CH1 EXT I2C · ADDR 0x48 [ACK] · 10kΩ PULL-UPS ENGAGED'
          : 'CH0/CH1 EXT I2C · ADDR 0x48 [NACK] · FLOATING SDA/SCL DETECTED';
      }
      actionBtn.textContent = logicFixed ? 'Inject Fault Again' : 'Apply AI Fix (10kΩ Pull-ups)';
    } else if (mode === 'power') {
      if (modeTitle) modeTitle.textContent = 'PROTECTED PSU · TPS61023 + SGM2553';
      if (led) led.classList.toggle('ok', !psuTripped);
      if (readout) {
        readout.textContent = psuTripped
          ? 'SGM2553 2µs CLAMP / nFAULT TRIPPED · OUTPUT CUT · ZERO DAMAGE'
          : '5.00V RAIL ACTIVE · 142 mA DRAW · 100/500 mA FUSE ARMED';
      }
      actionBtn.textContent = psuTripped ? 'Reset Electronic Fuse' : 'Simulate Dead-Short';
    } else if (mode === 'rf') {
      if (modeTitle) modeTitle.textContent = 'SUB-GHZ SPECTRUM · TI CC1101 + SMA';
      if (led) led.classList.add('ok');
      if (readout) readout.textContent = 'CENTER 433.92 MHz (SMA WHIP) · PEAK -38 dBm · ISM TELEMETRY';
      actionBtn.textContent = 'Sweep 868 / 915 MHz';
    } else {
      const m = MODS[modIdx];
      if (modeTitle) modeTitle.textContent = '10-PIN HOT-PLUG POGO · 6-MODULE AUTO-DETECT';
      if (led) led.classList.add('ok');
      if (readout) readout.textContent = `EEPROM ${m.addr} · ${m.name} · ${m.info}`;
      actionBtn.textContent = 'Snap Next Module (6 Total)';
    }
  }

  document.querySelectorAll('.bezel-controls .hw-key').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.bezel-controls .hw-key').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      mode = btn.dataset.mode || 'logic';
      syncUI();
    });
  });

  actionBtn.addEventListener('click', () => {
    if (mode === 'logic') logicFixed = !logicFixed;
    else if (mode === 'power') psuTripped = !psuTripped;
    else if (mode === 'rf') phase += 45;
    else modIdx = (modIdx + 1) % MODS.length;
    syncUI();
  });

  function draw() {
    const w = canvas.width, h = canvas.height;
    ctx.fillStyle = '#050608';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(255,255,255,0.045)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y < h; y += 50) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

    ctx.font = '500 11px JetBrains Mono, monospace';

    if (mode === 'logic') {
      ctx.fillStyle = '#a1a1a6';
      ctx.fillText('CH0 · I2C SCL (400 kHz)', 18, 28);
      ctx.fillText('CH1 · I2C SDA (0x48)', 18, 168);

      ctx.strokeStyle = logicFixed ? '#10b981' : '#e5e5ea';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x < w; x += 2) {
        const hi = Math.sin((x + phase) * 0.085) > 0;
        const y = (hi ? 52 : 112) + (logicFixed ? 0 : Math.sin(x * 0.5) * 4);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.strokeStyle = logicFixed ? '#f5f5f7' : '#e53935';
      ctx.beginPath();
      const bits = [1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0];
      for (let x = 0; x < w; x += 2) {
        const idx = Math.floor(((x + phase) / 48) % bits.length);
        const b = bits[(idx + bits.length) % bits.length];
        let y;
        if (logicFixed) y = b ? 192 : 254;
        else {
          const sub = ((x + phase) % 48) / 48;
          y = b ? (254 - Math.pow(sub, 0.5) * 42 + Math.sin(x * 0.4) * 6) : 254;
        }
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
    } else if (mode === 'power') {
      ctx.fillStyle = '#a1a1a6';
      ctx.fillText('INA219 LIVE CURRENT (mA) · SGM2553 ELECTRONIC FUSE', 18, 28);
      ctx.strokeStyle = psuTripped ? '#e53935' : '#10b981';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let x = 0; x < w; x += 3) {
        const y = psuTripped
          ? (x < w * 0.45 ? 160 : (x < w * 0.47 ? 42 : 252))
          : 155 + Math.sin((x + phase) * 0.04) * 14 + Math.cos(x * 0.12) * 4;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = psuTripped ? '#e53935' : '#f5f5f7';
      ctx.font = '600 28px Inter, sans-serif';
      ctx.fillText(psuTripped ? '0.00 A · PROTECTED (0.38 ms)' : '5.00 V · 142 mA', 22, 86);
    } else if (mode === 'rf') {
      ctx.fillStyle = '#a1a1a6';
      ctx.fillText('TI CC1101 RSSI SPECTRUM · 433.92 MHz BAND', 18, 28);
      ctx.strokeStyle = '#f5f5f7';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let x = 0; x < w; x += 4) {
        const dist = Math.abs(x - w * 0.5);
        const peak = Math.exp(-(dist * dist) / 1800) * 165;
        const floor = 248 - peak - Math.abs(Math.sin((x + phase) * 0.19) * 10);
        if (x === 0) ctx.moveTo(x, floor); else ctx.lineTo(x, floor);
      }
      ctx.stroke();
    } else {
      const m = MODS[modIdx];
      ctx.fillStyle = '#10b981';
      ctx.fillText(`MAGNETIC LOCK CONFIRMED · AT24C02 EEPROM ${m.addr}`, 28, 66);
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 32px Inter, sans-serif';
      ctx.fillText(m.name, 28, 128);
      ctx.fillStyle = '#a1a1a6';
      ctx.font = '500 15px JetBrains Mono, monospace';
      ctx.fillText(m.info, 28, 170);
      ctx.fillStyle = '#6e6e73';
      ctx.font = '400 12px JetBrains Mono, monospace';
      ctx.fillText('10-PIN ISOLATED POGO BUS: SPI + I2C + 3.3V SOFT-START · ZERO WIRES', 28, 224);
    }

    phase += 1.2;
    requestAnimationFrame(draw);
  }

  syncUI();
  requestAnimationFrame(draw);
})();

// ==================== 7. SMOOTH SPRING FAQ ACCORDION ====================
document.querySelectorAll('#faq-list .faq-q').forEach(btn => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    if (!item) return;
    btn.setAttribute('aria-expanded', String(item.classList.toggle('open')));
  });
});

// ==================== 8. WAITLIST & MODULE VOTE ====================
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const form = document.getElementById('waitlist-form');
const emailInput = document.getElementById('waitlist-email');
const feedback = document.getElementById('waitlist-feedback');
const votePanel = document.getElementById('post-signup-panel');
const voteConfirm = document.getElementById('ps-email-confirm');
const voteStatus = document.getElementById('ps-vote-status');

if (form && emailInput && feedback) {
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const email = emailInput.value.trim().slice(0, 120);
    if (!EMAIL_RE.test(email)) {
      feedback.textContent = 'Please enter a valid email address.';
      feedback.style.color = '#e53935';
      return;
    }

    if (FORMSPREE_ENDPOINT) {
      try {
        const res = await fetch(FORMSPREE_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ email, product: 'HEX-01-V2.2-ULTRA', tier: 'early-bird-189' }),
        });
        if (!res.ok) throw new Error('Network error');
      } catch {
        feedback.textContent = 'Network error — please try again.';
        feedback.style.color = '#e53935';
        return;
      }
    }

    try {
      const saved = JSON.parse(localStorage.getItem('hex01_waitlist_demo') || '[]');
      if (Array.isArray(saved) && !saved.includes(email)) {
        saved.push(email);
        localStorage.setItem('hex01_waitlist_demo', JSON.stringify(saved.slice(-50)));
      }
    } catch (_) {}

    lastRegisteredEmail = email;
    emailInput.value = '';
    if (FORMSPREE_ENDPOINT) {
      feedback.textContent = `Confirmed — ${email} is reserved for the $189 Early-Bird waitlist.`;
      feedback.style.color = '#10b981';
    } else {
      feedback.textContent = `Demo preview only (local browser storage — live Formspree endpoint pending EVT launch): ${email}`;
      feedback.style.color = '#00e5ff';
    }

    if (votePanel) {
      votePanel.hidden = false;
      if (voteConfirm) voteConfirm.textContent = `Reserved: ${email}`;
    }
  });
}

document.querySelectorAll('#module-vote-grid .v-chip').forEach(btn => {
  btn.addEventListener('click', async () => {
    const mod = btn.dataset.mod || '';
    if (!mod) return;
    document.querySelectorAll('#module-vote-grid .v-chip').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');

    try {
      const votes = JSON.parse(localStorage.getItem('hex01_module_votes') || '{}');
      if (votes && typeof votes === 'object' && !Array.isArray(votes)) {
        votes[mod] = (Number(votes[mod]) || 0) + 1;
        localStorage.setItem('hex01_module_votes', JSON.stringify(votes));
      }
    } catch (_) {}

    if (FORMSPREE_ENDPOINT && lastRegisteredEmail) {
      try {
        await fetch(FORMSPREE_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ email: lastRegisteredEmail, module_vote: mod, product: 'HEX-01' }),
        });
      } catch (_) {}
    }

    if (voteStatus) voteStatus.textContent = `Vote recorded: ${mod}. Thank you.`;
  });
});
