/* English Skills Practice — localhost mockup: shared core + student app.
   Data is kept in this browser's localStorage. Nothing is sent anywhere except
   the browser's own speech recognition service while the mic is in use. */
(() => {
  const D = window.DATA;
  const KEY = 'esp-mockup-v1';
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s || '').toLowerCase().replace(/[’]/g, "'").replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const now = () => new Date().toISOString();

  /* ---------- state ---------- */
  const fresh = () => ({
    platform: 'web', role: 'student', offline: false, motion: true, big: false, sound: true,
    user: null, micChecked: false, view: 'login', last: null,
    items: clone(D.items), attempts: [], practice: {}, downloads: {}, checks: clone(D.CHECKS), audit: [],
    elo: { th: {}, b: {} }, review: {}, dayOffset: 0, level: 'rec', voice: 'female'
  });
  const S = fresh();
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* keep fresh */ }
  // App mode: installed on a phone (or opened with ?app). No mockup control bar; Android layout,
  // student role, and real online/offline state from the device.
  const APP_MODE = new URLSearchParams(location.search).has('app') || window.matchMedia('(display-mode: standalone)').matches;
  if (APP_MODE) { S.platform = 'android'; S.role = 'student'; S.offline = !navigator.onLine; }
  // Older saved state (before the adaptive engine) lacks these fields.
  // Older saved items lack course links: copy them from the sample data.
  S.items.forEach((i) => { if (i.course === undefined) { const s = D.items.find((x) => x.id === i.id); if (s && s.course !== undefined) i.course = s.course; } });
  // Sample items not yet in saved data are added; sample items nobody edited take the current sample rating.
  D.items.forEach((s) => { const i = S.items.find((x) => x.id === s.id); if (!i) S.items.push(clone(s)); else if (i.updated === s.updated && (i.text || i.q) === (s.text || s.q)) i.diff = s.diff; });
  S.level = S.level || 'rec'; S.voice = S.voice || 'female'; S.accent = S.accent || 'us';
  S.elo = S.elo || { th: {}, b: {} }; S.review = S.review || {}; S.dayOffset = S.dayOffset || 0;
  Object.keys(S.practice).forEach((w) => { if (!S.review[w]) S.review[w] = { step: 0, due: Date.now() }; });
  const diffTag = (it) => { const l = it.status === 'validated' && D.levelOf(it); return l ? ` <span class="course">· ${D.LEVELS[l].name}</span>` : ''; };
  const courseTag = (it) => { const c = D.courseOf(it); return c ? ` <span class="course">· ${esc(c.course)}: ${esc(c.lesson)}</span>` : ''; };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage full */ } };
  const ui = {}; // transient screen state
  const setUi = (o) => { discardRecording(); Object.keys(ui).forEach((k) => delete ui[k]); Object.assign(ui, o || {}); };
  // Listen and compare: the student's own recording lives only in memory for the current item.
  function discardRecording() { if (ui.myAudio) { try { URL.revokeObjectURL(ui.myAudio); } catch (e) { /* ignore */ } } ui.myAudio = null; if (playing) { playing.pause(); playing = null; } }
  let playing = null;

  /* ---------- icons ---------- */
  const P = {
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0014 0M12 17v4"/>',
    headphones: '<path d="M4 14v-2a8 8 0 0116 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
    book: '<path d="M2 5h7a3 3 0 013 3v12a2 2 0 00-2-2H2zM22 5h-7a3 3 0 00-3 3v12a2 2 0 012-2h8z"/>',
    pen: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>',
    home: '<path d="M3 11l9-8 9 8M5 10v10h14V10"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
    upload: '<path d="M12 21V9M7 14l5-5 5 5M4 3h16"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    back: '<path d="M15 18l-6-6 6-6"/>',
    chev: '<path d="M9 6l6 6-6 6"/>',
    volume: '<path d="M11 5L6 9H2v6h4l5 4zM15.5 8.5a5 5 0 010 7"/>',
    check: '<path d="M5 12l5 5L20 7"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    wifiOff: '<path d="M2 2l20 20M8.5 16.5a5 5 0 017 0M5 12.9a10 10 0 015.2-2.8M19 12.9a10 10 0 00-2.4-1.6M12 20h.01"/>',
    refresh: '<path d="M21 12a9 9 0 11-3-6.7L21 8M21 3v5h-5"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    logout: '<path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>',
    clipboard: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h2M9 14l2 2 4-4"/>',
    wave: '<path d="M2 12h2M6 8v8M10 5v14M14 8v8M18 10v4M22 12h-2"/>',
    users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0114 0M16 3.1a4 4 0 010 7.8M22 21a7 7 0 00-4-6.3"/>',
    layers: '<path d="M12 2l10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>',
    cloud: '<path d="M7 18a5 5 0 01-.9-9.9A6 6 0 0117.7 9 4.5 4.5 0 0117.5 18z"/>'
  };
  const icon = (n, s = 20) => n === 'play'
    ? `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>`
    : `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;
  const SKILL_ICON = { speaking: 'mic', listening: 'headphones', reading: 'book', writing: 'pen' };
  const seal = (s = 34) => `<svg width="${s}" height="${s}" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18.5" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="20" cy="20" r="14" fill="none" stroke="currentColor" stroke-width=".8" stroke-dasharray="1.5 2"/><path d="M13.5 20.5l4.2 4.2 8.8-9.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const sealLabel = () => `<span class="seal" title="Approved by English validators">${seal(30)} Validated</span>`;

  /* ---------- helpers ---------- */
  function toast(msg) {
    document.querySelectorAll('.toast').forEach((t) => t.remove());
    const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), 2800);
  }
  /* ---------- feedback sounds: synthesized with Web Audio (no files, works offline) ----------
     Feedback cues, not rewards: right, wrong, mic on/off, activity finished, a light tick on navigation.
     Never played over the model voice or while the microphone is listening. Off in Settings > Sounds. */
  let sctx = null;
  const SFX = {
    right: { wave: 'sine', vol: 0.08, notes: [[659.25, 0, 0.12], [987.77, 0.09, 0.24]] },
    wrong: { wave: 'triangle', vol: 0.07, notes: [[311.13, 0, 0.18], [261.63, 0.12, 0.28]] },
    clear: { wave: 'sine', vol: 0.08, notes: [[659.25, 0, 0.14], [987.77, 0.08, 0.2], [1318.51, 0.16, 0.42]] },
    micOn: { wave: 'sine', vol: 0.06, notes: [[660, 0, 0.06], [880, 0.05, 0.07]] },
    micOff: { wave: 'sine', vol: 0.06, notes: [[880, 0, 0.06], [660, 0.05, 0.07]] },
    done: { wave: 'sine', vol: 0.07, notes: [[523.25, 0, 0.55], [659.25, 0.09, 0.55], [783.99, 0.18, 0.7]] },
    tap: { wave: 'sine', vol: 0.02, notes: [[1250, 0, 0.03]] }
  };
  function sfx(kind) {
    if (S.sound === false || !SFX[kind]) return;
    try { if (speechSynthesis.speaking || (ttsA && !ttsA.paused)) return; } catch (e) { /* no speech synthesis */ }
    if (ui.rec === 'listening' && kind !== 'micOn') return;
    try {
      sctx = sctx || new (window.AudioContext || window.webkitAudioContext)();
      if (sctx.state === 'suspended') sctx.resume().catch(() => {});
      const { wave, vol, notes } = SFX[kind], t0 = sctx.currentTime + 0.01;
      notes.forEach(([f, at, dur]) => {
        const o = sctx.createOscillator(), g = sctx.createGain();
        o.type = wave; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t0 + at); g.gain.linearRampToValueAtTime(vol, t0 + at + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + dur);
        o.connect(g); g.connect(sctx.destination); o.start(t0 + at); o.stop(t0 + at + dur + 0.05);
      });
    } catch (e) { /* audio unavailable */ }
  }
  function confetti() {
    if (!S.motion || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
    const colors = ['#0B4A24', '#E0B84A', '#13613A', '#1C7A43'];
    for (let i = 0; i < 44; i++) {
      const c = document.createElement('i');
      c.style.left = Math.random() * 100 + '%'; c.style.height = 8 + (i % 3) * 4 + 'px';
      c.style.background = colors[i % 4];
      c.style.animationDuration = (1.8 + Math.random() * 1.4).toFixed(2) + 's';
      c.style.animationDelay = (Math.random() * 0.4).toFixed(2) + 's';
      box.appendChild(c);
    }
    document.body.appendChild(box); setTimeout(() => box.remove(), 4000);
  }
  function lev(a, b) {
    const m = a.length, n = b.length; if (!m || !n) return Math.max(m, n);
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }
  const sim = (a, b) => (a || b ? 1 - lev(a, b) / Math.max(a.length, b.length) : 1);
  function shuffle(arr, seed) {
    let h = 0; for (const c of String(seed)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { h = (h * 1103515245 + 12345) >>> 0; const j = h % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    if (a.length > 1 && a.every((x, i) => x === arr[i])) a.push(a.shift());
    return a;
  }
  /* Model voice (Settings): the real app uses Azure text-to-speech with an American English female or
     male neural voice. The mockup picks a matching browser voice; if the browser does not say which
     voice is which (e.g., on Android), it changes the pitch instead. */
  const FEMALE = /\b(zira|aria|jenny|samantha|susan|karen|hazel|libby|sonia|allison|ava|emma|michelle|female|woman)\b/i;
  const MALE = /\b(david|mark|guy|daniel|alex|fred|george|christopher|eric|james|ryan|tom|male|man)\b/i;
  const LANG = () => (S.accent === 'gb' ? 'en-GB' : 'en-US');
  function modelVoice() {
    let vs = []; try { vs = speechSynthesis.getVoices().filter((v) => v.lang.replace('_', '-').toLowerCase() === LANG().toLowerCase()); } catch (e) { /* none */ }
    const want = S.voice === 'male' ? MALE : FEMALE, avoid = S.voice === 'male' ? FEMALE : MALE;
    return vs.find((v) => want.test(v.name) && !avoid.test(v.name)) || null;
  }
  try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => {}; } catch (e) { /* none */ }
  /* Demo only: pre-generated ElevenLabs files (js/tts-index.js) for a clearer voice; browser voice otherwise. */
  let ttsA = null;
  function hush() { if (ttsA) { ttsA.pause(); ttsA = null; } try { speechSynthesis.cancel(); } catch (e) { /* none */ } }
  function speak(text, rate = 0.95) {
    const t = String(text).trim(), T = window.TTS || {};
    const id = T[t] || T[t.toLowerCase()] || T[t.toLowerCase().replace(/^[^a-z']+|[^a-z']+$/g, '')];
    // shortcut: the ElevenLabs demo files are American only; British uses the browser's UK voice.
    if (id && S.accent !== 'gb') {
      hush();
      const a = new Audio(`audio/${S.voice === 'male' ? 'm' : 'f'}/${id}.mp3`); ttsA = a;
      a.playbackRate = Math.min(1, rate / 0.95);
      a.onerror = () => { if (ttsA === a) { ttsA = null; browserSpeak(t, rate); } };
      a.play().catch(() => { if (ttsA === a) { ttsA = null; browserSpeak(t, rate); } });
      return;
    }
    browserSpeak(t, rate);
  }
  function browserSpeak(text, rate) {
    try {
      const u = new SpeechSynthesisUtterance(text); u.lang = LANG(); u.rate = rate;
      const v = modelVoice();
      if (v) u.voice = v; else u.pitch = S.voice === 'male' ? 0.75 : 1.2;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (e) { toast('This browser cannot play speech audio.'); }
  }
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  const fmtDate = (iso) => new Date(iso).toLocaleString('en-PH', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  function itemLabel(it) {
    if (it.text) return it.text;
    if (it.q) return it.q;
    if (it.type === 'blank') return `${it.before} ___ ${it.after}`;
    if (it.type === 'fix') return `Fix: ${it.wrong}`;
    if (it.type === 'arrange') return `Arrange: ${it.sentence}`;
    if (it.type === 'free') return `Free writing: ${it.prompt.split(' ').slice(0, 8).join(' ')}…`;
    return it.id;
  }
  const liveAttempts = () => S.attempts.filter((a) => !a.voided);
  const pending = () => S.attempts.filter((a) => !a.synced).length;
  const validatedIn = (skill, topic) => S.items.filter((i) => i.skill === skill && i.topic === topic && i.status === 'validated');
  const pkgKey = (skill, topic) => skill + ':' + topic;

  /* ---------- audio: recognition + live waveform ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recog = null, stream = null, raf = 0, actx = null, mrec = null;
  let an = null, idleT = 0, endT = 0, capT = 0;
  // iPhone/iPad: Safari's speech recognition fights a second open microphone, and must start inside the tap.
  const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  // Stop one recording but keep the microphone open, so the next attempt starts at once.
  function stopCapture() {
    clearTimeout(endT); clearTimeout(capT);
    if (recog) { try { recog.abort(); } catch (e) { /* ignore */ } recog = null; }
    if (mrec && mrec.state === 'recording') { try { mrec.stop(); } catch (e) { /* ignore */ } }
    mrec = null;
    cancelAnimationFrame(raf); raf = 0;
    clearTimeout(idleT); idleT = setTimeout(releaseMic, IOS ? 0 : 20000); // close the mic after 20 s without recording
  }
  function releaseMic() {
    clearTimeout(idleT);
    if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
    if (actx) { actx.close().catch(() => {}); actx = null; }
    an = null;
  }
  function stopAll() { stopCapture(); releaseMic(); }
  async function openMeter(onLevel) {
    clearTimeout(idleT);
    // Create and resume the audio context synchronously inside the click, before any await,
    // so the browser treats it as user-started (otherwise it can stay suspended).
    if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume().catch(() => {});
    if (!stream || !stream.active) {
      const ctx = actx;
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      if (actx !== ctx) { stream.getTracks().forEach((t) => t.stop()); stream = null; return; } // stopped while waiting
      an = null;
    }
    if (!an) { an = actx.createAnalyser(); an.fftSize = 256; actx.createMediaStreamSource(stream).connect(an); }
    const buf = new Uint8Array(an.frequencyBinCount);
    cancelAnimationFrame(raf);
    const loop = () => { if (!an) return; an.getByteFrequencyData(buf); onLevel(buf); raf = requestAnimationFrame(loop); };
    loop();
  }
  function drawWave(buf) {
    const c = $('#wave'); if (!c) return;
    const g = c.getContext('2d'), w = c.width, h = c.height, bars = 28, bw = w / bars;
    g.clearRect(0, 0, w, h); g.fillStyle = '#C2352B';
    for (let i = 0; i < bars; i++) {
      const v = buf[Math.floor((i / bars) * buf.length * 0.7)] / 255;
      const bh = Math.max(4, v * h);
      g.fillRect(i * bw + 2, (h - bh) / 2, bw - 4, bh);
    }
  }

  // iPhone: Safari cannot open a second microphone for the waveform, so animate it from speech activity instead.
  function speechMeter() {
    let lvl = 0.12, t = 0; const buf = new Uint8Array(128);
    const loop = () => {
      t += 0.18; lvl = Math.max(0.12, lvl * 0.95);
      for (let i = 0; i < buf.length; i++) buf[i] = Math.min(255, 255 * lvl * (0.45 + 0.55 * Math.abs(Math.sin(t + i * 0.45)) * (0.6 + Math.random() * 0.8)));
      drawWave(buf); raf = requestAnimationFrame(loop);
    };
    cancelAnimationFrame(raf); loop();
    return (v) => { lvl = Math.max(lvl, v); };
  }
  function startRec() {
    if (!SR) { ui.rec = 'unsupported'; render(true); return; }
    stopCapture();
    Object.assign(ui, { rec: 'listening', ready: false, interim: '' }); render(true);
    discardRecording();
    hush();
    let bump = null;
    if (IOS) { bump = speechMeter(); startRecognition(); return; }
    // Open the microphone first, then start recognition, so the two do not compete for the device.
    openMeter(drawWave).catch(() => { /* waveform and replay are optional */ }).then(() => {
      if (ui.rec !== 'listening') { stopCapture(); return; } // stopped before the mic opened
      startRecorder();
      startRecognition();
    });
    function startRecorder() {
      if (!window.MediaRecorder || !stream) return;
      const chunks = []; const m = new MediaRecorder(stream); mrec = m;
      m.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      m.onstop = () => {
        if (!chunks.length || S.view !== 'activity') return;
        discardRecording(); ui.myAudio = URL.createObjectURL(new Blob(chunks, { type: m.mimeType }));
        if (ui.rec === 'done') render(true);
      };
      try { m.start(); } catch (e) { /* replay is optional */ }
    }
    function startRecognition() {
    const r = new SR(); r.lang = LANG(); r.interimResults = true; r.maxAlternatives = 1; r.continuous = true;
    let finalText = '';
    const finish = () => { try { r.stop(); } catch (er) { /* ignore */ } };
    const it0 = cur(), words = it0 && it0.text ? norm(it0.text).split(' ').filter(Boolean).length : 1;
    capT = setTimeout(finish, Math.min(15000, 5000 + words * 800)); // hard limit for one attempt
    r.onresult = (e) => {
      let t = ''; for (const res of e.results) t += (t ? ' ' : '') + res[0].transcript.trim();
      ui.interim = t; const el = $('#interim'); if (el) el.textContent = '“' + t + '”';
      if (bump) bump(1);
      if (e.results[e.results.length - 1].isFinal) finalText = t;
      const it = cur(), got = norm(t).split(' ').filter(Boolean), want = it && it.text ? norm(it.text).split(' ').filter(Boolean) : [];
      const all = want.length && want.every((w) => got.some((h) => sim(w, h) >= 0.85));
      // Finish after a pause: short once every target word is heard, longer otherwise (for mid-sentence pauses).
      clearTimeout(endT); endT = setTimeout(finish, all ? 900 : 1800);
    };
    const ready = () => { if (ui.rec !== 'listening' || ui.ready) return; ui.ready = true; sfx('micOn'); const st = $('#recStatus'); if (st) st.textContent = 'Listening… speak now.'; };
    r.onaudiostart = ready; r.onspeechstart = () => { if (bump) bump(0.8); }; r.onstart = () => setTimeout(ready, 150);
    r.onerror = (e) => { if (e.error === 'aborted') { recog = null; return; } // we stopped it ourselves
      ui.rec = e.error === 'no-speech' ? 'nospeech' : 'error'; ui.recErr = e.error; recog = null; e.error === 'no-speech' ? stopCapture() : stopAll(); render(true); };
    r.onend = () => {
      recog = null; stopCapture();
      if (ui.rec !== 'listening') return;
      const heard = finalText || ui.interim;
      if (heard) evaluateSpeech(heard); else { ui.rec = 'nospeech'; render(true); }
    };
    recog = r;
    try { r.start(); } catch (e) { ui.rec = 'error'; render(true); }
    }
  }

  /* ---------- adaptive engine: Elo mastery per topic + spaced review of flagged words ----------
     Concept note, Section L: theta per learner and topic, b per item (from the validators'
     easy/medium/hard rating), P = 1/(1 + e^-(theta - b)), theta += K(r - P), b -= K(r - P).
     Recommend the lowest-mastery topic; within it, items with predicted success nearest 0.75.
     Flagged words come back after 1, 3, 7 and 14 days and restart after an error.
     Estimates steer recommendations only; they are never shown as points. */
  const K = 0.4, TARGET = 0.75, STEPS = [1, 3, 7, 14], DAY = 864e5;
  const B0 = { words: -1, vocabulary: 0, sentences: 1 };
  const clock = () => Date.now() + (S.dayOffset || 0) * DAY;
  const thKey = (skill, topic) => `${S.user?.email || 'guest'}|${skill}|${topic}`;
  const theta = (skill, topic) => S.elo.th[thKey(skill, topic)] ?? 0;
  const diff = (it) => S.elo.b[it.id] ?? (it.diff ?? B0[it.topic] ?? 0);
  const predict = (th, b) => 1 / (1 + Math.exp(-(th - b)));
  function eloUpdate(it, r) {
    if (!it || it.topic === 'practice' || !D.TOPICS[it.topic]) return;
    const k = thKey(it.skill, it.topic), th = theta(it.skill, it.topic), b = diff(it), e = r - predict(th, b);
    S.elo.th[k] = th + K * e; S.elo.b[it.id] = b - K * e;
  }
  function usable(skill, topic) {
    if (!validatedIn(skill, topic).length) return false;
    if (S.offline && (skill === 'speaking' || !S.downloads[pkgKey(skill, topic)])) return false;
    return true;
  }
  function recommend() {
    const cands = [];
    ['speaking', 'listening', 'reading', 'writing'].forEach((skill) => Object.keys(D.TOPICS).forEach((topic) => {
      if (!usable(skill, topic)) return;
      const mine = liveAttempts().filter((a) => a.user === S.user?.name && a.skill === skill && a.topic === topic);
      cands.push({ skill, topic, th: theta(skill, topic), n: mine.length, recent: mine.slice(-5) });
    }));
    cands.sort((a, b) => a.th - b.th || a.n - b.n);
    return cands[0] || null;
  }
  function recReason(r) {
    if (!r.n) return 'You have not practiced this topic yet.';
    const ok = r.recent.filter((a) => a.ok).length;
    if (r.recent.length === 1) return `Your lowest-mastery topic. Your last answer here was ${ok ? 'correct' : 'not correct'}.`;
    return `Your lowest-mastery topic: ${ok} of your last ${r.recent.length} answers here were correct.`;
  }
  const dueWords = () => Object.keys(S.review).filter((w) => S.review[w].due <= clock()).sort((a, b) => S.review[a].due - S.review[b].due);
  function flagWord(w) { S.practice[w] = (S.practice[w] || 0) + 1; S.review[w] = { step: 0, due: clock() }; }
  function reviewWord(w, ok) {
    const r = S.review[w]; if (!r) return;
    if (!ok) { r.step = 0; r.due = clock() + STEPS[0] * DAY; return; }
    if (r.step >= STEPS.length) { delete S.review[w]; delete S.practice[w]; return; }
    r.due = clock() + STEPS[r.step] * DAY; r.step++;
  }
  function dueLabel(w) {
    const r = S.review[w]; if (!r) return '';
    const d = Math.ceil((r.due - clock()) / DAY);
    return d <= 0 ? 'due now' : d === 1 ? 'tomorrow' : `in ${d} days`;
  }

  /* ---------- grammar check (stands in for the self-hosted LanguageTool server) ---------- */
  const SPELL = { recieve: 'receive', recieved: 'received', recieving: 'receiving', definately: 'definitely', seperate: 'separate', wich: 'which', untill: 'until', alot: 'a lot', enviroment: 'environment', occured: 'occurred', adress: 'address', begining: 'beginning', writting: 'writing', wirte: 'write', databse: 'database', algoritm: 'algorithm', algorythm: 'algorithm', chager: 'charger' };
  const AGREE = { go: 'goes', do: 'does', have: 'has', check: 'checks', need: 'needs', want: 'wants', use: 'uses', work: 'works', make: 'makes', take: 'takes', run: 'runs', save: 'saves', send: 'sends', study: 'studies', fix: 'fixes', store: 'stores' };
  function grammarCheck(text) {
    const t = String(text || '').replace(/\s+/g, ' ').trim(), out = [];
    if (!t) return out;
    (t.match(/[A-Za-z]+/g) || []).forEach((w) => { const f = SPELL[w.toLowerCase()]; if (f) out.push({ msg: 'Possible spelling mistake.', bad: w, fix: f }); });
    const m = t.match(/\b(he|she|it)\s+([a-z]+)\b/i); if (m && AGREE[m[2].toLowerCase()]) out.push({ msg: `The verb after “${m[1]}” must agree with it.`, bad: m[2], fix: AGREE[m[2].toLowerCase()] });
    if (/\b\w+er\s+then\b/i.test(t)) out.push({ msg: 'Use “than” in comparisons.', bad: 'then', fix: 'than' });
    const dup = t.match(/\b(\w+)\s+\1\b/i); if (dup) out.push({ msg: 'A word is repeated.', bad: dup[0], fix: dup[1] });
    if (/^[a-z]/.test(t)) out.push({ msg: 'A sentence starts with a capital letter.', bad: t.split(' ')[0], fix: t[0].toUpperCase() + t.split(' ')[0].slice(1) });
    if (!/[.!?]$/.test(t)) out.push({ msg: 'The sentence has no end punctuation.', bad: '', fix: 'add a period' });
    return out;
  }

  /* ---------- difficulty: Recommended (adaptive, default) or a level the learner chooses ----------
     All levels are always open (no unlocking). Whatever the learner picks, the Elo update uses the
     item's difficulty, so mastery estimates stay correct. */
  const inLevel = (skill, topic, level) => validatedIn(skill, topic).filter((it) => !level || level === 'rec' || D.levelOf(it) === level);

  /* ---------- sessions ---------- */
  const cur = () => (ui.list ? ui.list[ui.idx] : null);
  // "Your own script": the student's own text (report, defense opening, interview answer). Held in memory only:
  // never saved, never sent to content, not in performance records; it disappears when the app is closed.
  let ownText = '';
  const OWN_MAX = 400;
  function ownItems() {
    return ownText.replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+/).map((t) => t.trim()).filter((t) => /[a-z]/i.test(t))
      .slice(0, 8).map((t, i) => ({ id: 'own:' + i, skill: 'speaking', topic: 'own', text: t.split(' ').slice(0, 25).join(' ') }));
  }
  function sessionItems(skill, topic, level = 'rec') {
    if (topic === 'own') return ownItems();
    if (topic === 'practice') return dueWords().slice(0, 8).map((w) => ({ id: 'pw:' + w, skill: 'speaking', topic: 'practice', text: w }));
    const th = theta(skill, topic);
    return inLevel(skill, topic, level).slice().sort((a, b) => Math.abs(predict(th, diff(a)) - TARGET) - Math.abs(predict(th, diff(b)) - TARGET));
  }
  function resetItem() {
    discardRecording();
    Object.assign(ui, { answer: '', grammar: null, checked: false, ok: null, rec: 'idle', heard: '', interim: '', words: [], score: null, picked: null, plays: 0, gloss: null, photo: null, qStarted: false, showP: false, lookedBack: false });
    const it = cur();
    if (it && it.type === 'arrange') { ui.pool = shuffle(it.sentence.split(' ').map((w, i) => ({ i, w })), it.id); ui.line = []; }
    if (it && it.type === 'fix') ui.answer = it.wrong;
  }
  function startSession(skill, topic, level = S.level) {
    const list = sessionItems(skill, topic, level);
    if (!list.length) { toast(topic === 'practice' ? 'No words are due for review today.' : topic === 'own' ? 'Type or paste your text first.' : level && level !== 'rec' ? `No ${D.LEVELS[level].name.toLowerCase()} items in this topic yet.` : 'No validated items in this topic yet.'); return; }
    stopAll();
    if (topic !== 'practice' && topic !== 'own') S.last = { skill, topic };
    setUi({ skill, topic, list, idx: 0, results: [] }); resetItem();
    S.view = 'activity'; save(); render();
  }
  function record(ok, score, answer) {
    const it = cur();
    if (it.topic !== 'own') S.attempts.push({ id: 'a' + Date.now().toString(36), user: S.user?.name, itemId: it.id, label: itemLabel(it), skill: ui.skill, topic: ui.topic, ok, score, answer, at: now(), synced: !S.offline, voided: false, ...(ui.lookedBack ? { lookedBack: true } : {}) });
    ui.results.push({ label: itemLabel(it), answer, ok, score, lookedBack: ui.lookedBack });
    if (APP_MODE && S.motion && navigator.vibrate) navigator.vibrate(ok ? 12 : [10, 40, 10]);
    // Speaking only: a brighter chime when the pronunciation score is 90+ (feedback on that attempt; not counted or stored).
    sfx(!ok ? 'wrong' : (ui.skill === 'speaking' && score >= 90 ? 'clear' : 'right'));
    if (it.type !== 'free') eloUpdate(it, ui.skill === 'speaking' ? (score || 0) / 100 : ok ? 1 : 0);
    save();
  }
  function evaluateSpeech(heard) {
    const it = cur();
    const target = it.text.replace(/[.,!?]/g, '').split(/\s+/);
    const got = norm(heard).split(' ').filter(Boolean);
    const words = target.map((w) => {
      const n = norm(w); let best = 0; for (const h of got) best = Math.max(best, sim(n, h));
      return { word: w, s: best, ok: best >= 0.85 };
    });
    const accuracy = Math.round((words.reduce((a, w) => a + w.s, 0) / words.length) * 100);
    const completeness = pct(words.filter((w) => w.s >= 0.5).length, words.length);
    const ok = accuracy >= 80 && words.every((w) => w.ok);
    ui.scrollResult = true;
    Object.assign(ui, { rec: 'done', heard, words, score: accuracy, completeness, checked: true, ok });
    words.forEach((w) => {
      const k = norm(w.word); if (!k) return;
      if (ui.topic === 'practice') reviewWord(k, w.ok);
      else if (!w.ok) flagWord(k);
    });
    record(ok, accuracy, heard);
    render(true);
  }
  function checkAnswer() {
    const it = cur(); let ok = false, score = 0, answer = ui.answer;
    if (ui.skill === 'listening') {
      const t = norm(it.text).split(' '), a = norm(ui.answer).split(' ');
      // Mark a word correct only if it appears in the right order (longest common subsequence),
      // so typing the right words in the wrong order is not shown as all correct.
      const L = t.map(() => Array(a.length + 1).fill(0)).concat([Array(a.length + 1).fill(0)]);
      for (let i = t.length - 1; i >= 0; i--) for (let j = a.length - 1; j >= 0; j--) L[i][j] = t[i] === a[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
      const hit = new Set(); for (let i = 0, j = 0; i < t.length && j < a.length;) { if (t[i] === a[j]) { hit.add(i); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
      ui.words = t.map((w, i) => ({ word: w, ok: hit.has(i) }));
      score = pct(ui.words.filter((w) => w.ok).length, t.length); ok = norm(ui.answer) === norm(it.text);
    } else if (it.type === 'arrange') {
      answer = ui.line.map((x) => x.w).join(' ');
      if (!ui.line.length) { toast('Tap the words to build the sentence first.'); return; }
      ok = norm(answer) === norm(it.sentence); score = ok ? 100 : 0;
    } else if (it.type === 'free') {
      const n = (ui.answer.match(/[A-Za-z']+/g) || []).length;
      if (n < it.min) { toast(`Write at least ${it.min} words (you have ${n}).`); return; }
      ui.grammar = ui.answer.split(/(?<=[.!?])\s+/).flatMap(grammarCheck);
      ok = true; score = Math.max(0, 100 - ui.grammar.length * 10);
    } else {
      if (!norm(ui.answer)) { toast('Type your answer first.'); return; }
      ok = it.answers.includes(norm(ui.answer)); score = ok ? 100 : 0;
      ui.grammar = grammarCheck(it.type === 'fix' ? ui.answer : `${it.before} ${ui.answer.trim()} ${it.after}`);
    }
    Object.assign(ui, { checked: true, ok, score });
    record(ok, score, answer); render(true);
  }
  function nextItem() {
    stopCapture(); discardRecording();
    if (ui.idx >= ui.list.length - 1) { releaseMic(); S.view = 'results'; save(); render(); sfx('done'); confetti(); return; }
    ui.idx++; resetItem(); render();
  }

  /* ---------- navigation ---------- */
  function go(view) {
    stopAll(); discardRecording(); hush();
    S.view = view; save(); render();
  }
  function setOffline(off) {
    S.offline = off; save(); render(true);
    if (!off && pending()) setTimeout(syncNow, 1200);
  }
  if (APP_MODE) {
    window.addEventListener('online', () => setOffline(false));
    window.addEventListener('offline', () => setOffline(true));
  }
  function syncNow() {
    if (S.offline) { toast('You are offline. Records will sync when you reconnect.'); return; }
    const n = pending(); if (!n) { toast('Everything is already synchronized.'); return; }
    S.attempts.forEach((a) => { a.synced = true; }); save(); render(true);
    toast(`${n} record${n > 1 ? 's' : ''} synchronized.`);
  }

  /* ---------- shared chrome ---------- */
  function demoBar() {
    const seg = (act, val, label, on) => `<button data-act="${act}" data-v="${val}" aria-pressed="${on}">${label}</button>`;
    return `
      <span class="seg" role="group" aria-label="Platform">${seg('platform', 'web', 'Web', S.platform === 'web')}${seg('platform', 'android', 'Android app', S.platform === 'android')}</span>
      <span class="seg" role="group" aria-label="Role">${seg('role', 'student', 'Student', S.role === 'student')}${S.platform === 'web' ? seg('role', 'admin', 'Admin / validator', S.role === 'admin') : ''}</span>
      ${S.platform === 'android' ? `<label class="row" style="gap:6px;cursor:pointer"><input type="checkbox" data-act="offline" ${S.offline ? 'checked' : ''}> Simulate offline</label>` : ''}
      <label class="row" style="gap:6px;cursor:pointer"><input type="checkbox" data-act="motion" ${S.motion ? 'checked' : ''}> Motion</label>
      ${S.view === 'activity' && ui.skill === 'speaking' && ui.rec !== 'listening' && S.user ? '<button class="link" data-act="demoSpeech">Simulate speech</button><button class="link" data-act="demoClear">Simulate clear speech</button>' : ''}
      ${S.user && S.role === 'student' ? `<button class="link" data-act="nextDay" title="Demo clock for spaced review">Next day${S.dayOffset ? ` (+${S.dayOffset})` : ''}</button>` : ''}
      <span class="spacer"></span><button class="link" data-act="reset">Reset</button>`;
  }
  const STUDENT_NAV = [['home', 'home', 'Practice'], ['progress', 'chart', 'Progress'], ['downloads', 'download', 'Downloads'], ['settings', 'settings', 'Settings']];
  const ADMIN_NAV = [['admin-content', 'layers', 'Content'], ['admin-review', 'clipboard', 'Validation queue'], ['admin-errors', 'target', 'Common errors'], ['admin-pron', 'wave', 'Pronunciation check'], ['admin-records', 'users', 'Learner records']];
  function navFor() { return S.role === 'admin' ? ADMIN_NAV : STUDENT_NAV.filter(([v]) => v !== 'downloads' || S.platform === 'android'); }
  function activeNav() {
    const v = S.view;
    if (['topics', 'activity', 'results', 'setup'].includes(v)) return 'home';
    return v;
  }
  function side() {
    const a = activeNav();
    const queue = S.items.filter((i) => i.status === 'needs-validation').length;
    const links = navFor().map(([v, ic, l]) => `<button class="nav" data-act="go" data-v="${v}" ${a === v ? 'aria-current="page"' : ''}><span>${l}</span>${v === 'admin-review' && queue ? `<span class="count">${queue}</span>` : ''}</button>`).join('');
    const u = S.user || {};
    return `<header class="side">
      <div class="brand"><span class="disp">English Skills Practice</span><span class="tiny muted">${S.role === 'admin' ? 'Administration' : 'NCF College of Computer Studies'}</span></div>
      <nav class="navs" aria-label="Main">${links}</nav>
      <div class="foot"><div class="who"><div class="small" style="font-weight:700">${esc(u.name || 'Student')}</div><div class="tiny muted">${esc(u.program || (S.role === 'admin' ? 'Administrator' : ''))}</div></div>
      <button class="iconbtn" data-act="signOut" aria-label="Sign out" title="Sign out">${icon('logout', 18)}</button></div>
    </header>`;
  }
  function bottom() {
    const a = activeNav();
    const queue = S.items.filter((i) => i.status === 'needs-validation').length;
    return `<nav class="bottom" aria-label="Main">${navFor().map(([v, ic, l]) => `<button data-act="go" data-v="${v}" ${a === v ? 'aria-current="page"' : ''}>${icon(ic, 22)}${l}${v === 'admin-review' && queue ? `<span class="count" aria-label="${queue} waiting">${queue}</span>` : ''}</button>`).join('')}</nav>`;
  }
  function topBar() {
    const back = { topics: 'home', activity: ui.topic === 'practice' ? 'home' : ui.topic === 'own' ? 'ownscript' : 'topics', results: 'home', ownscript: 'topics' }[S.view];
    const sub = S.view === 'activity' ? (ui.topic === 'practice' ? 'My practice words' : ui.topic === 'own' ? 'Your own script' : ui.topic ? D.TOPICS[ui.topic].name : '') : S.view === 'ownscript' ? 'Your own script' : '';
    const plain = { home: 'English Skills Practice', progress: 'Progress', downloads: 'Offline downloads', settings: 'Settings', setup: 'Device check' }[S.view];
    const title = S.view === 'results' ? '<b>Results</b>' : ['topics', 'activity', 'ownscript'].includes(S.view) ? `<b>${esc(D.SKILLS[ui.skill]?.name || '')}</b>${sub ? `<span class="muted">${esc(sub)}</span>` : ''}` : S.role !== 'admin' && plain ? `<b>${plain}</b>` : '';
    const n = pending();
    if (!title && !back && !S.offline && !n) return '';
    return `<div class="crumb${back ? '' : ' root'}">
      ${back ? `<button class="iconbtn" data-act="go" data-v="${back}" aria-label="Back">${icon('back')}</button>` : ''}
      <div class="title">${title}</div>
      ${S.offline ? `<span class="chip off">${icon('wifiOff', 14)} Offline</span>` : ''}
      ${n && S.platform === 'android' ? `<button class="chip warn" data-act="go" data-v="downloads" title="Records waiting to sync">${icon('refresh', 14)} ${n} pending</button>` : ''}
    </div>`;
  }

  /* ---------- auth ---------- */
  function authView() {
    const f = ui.f || (ui.f = {});
    const admin = S.role === 'admin';
    const art = `<div class="auth-art">
      <div><span class="disp" style="font-size:18px">English Skills Practice</span><div class="tiny muted">NCF College of Computer Studies</div></div>
      <div class="stack" style="gap:22px;margin-top:auto">
        <h1 style="font-size:clamp(32px,3.8cqi,46px);color:#fff">Practice English the way you use it in class.</h1>
        <div class="sample entry">${entryHead({ skill: 'speaking', text: 'algorithm' }, { meta: false })}</div>
        <p class="muted" style="max-width:44ch">Say words and sentences and see which ones need work. Listen, read, and type complete sentences. Every item is checked by English validators.</p>
        <div class="skill-list">${['speaking', 'listening', 'reading', 'writing'].map((k) => `<span>${D.SKILLS[k].name}</span>`).join('')}</div>
      </div>
      <p class="tiny muted" style="margin-top:28px">Research prototype, College of Computer Studies</p>
    </div>`;
    let form = '';
    if (S.view === 'register') {
      form = `<h1 class="h1">Create your account</h1>
        <p class="muted">Use your student email. You can withdraw from the study at any time.</p>
        <div class="field"><label class="lbl" for="rn">Full name</label><input id="rn" class="input" data-model="f.name" value="${esc(f.name)}" autocomplete="name"></div>
        <div class="field"><label class="lbl" for="re">Student email</label><input id="re" class="input" type="email" data-model="f.email" value="${esc(f.email)}" placeholder="name@school.edu.ph"></div>
        <div class="field"><label class="lbl" for="rp">Program</label><select id="rp" class="input" data-model="f.program"><option value="">Choose your program</option>${['BS Information Technology', 'BS Computer Science', 'BS Information Systems', 'Associate in Computer Technology'].map((p) => `<option ${f.program === p ? 'selected' : ''}>${p}</option>`).join('')}</select></div>
        <div class="field"><label class="lbl" for="rw">Password</label><input id="rw" class="input" type="password" data-model="f.pw" autocomplete="new-password"></div>
        <div class="card" style="padding:14px;display:flex;flex-direction:column;gap:10px">
          <label class="check"><input type="checkbox" data-model="f.c1" ${f.c1 ? 'checked' : ''}><span><b>Required:</b> I have read the study information and agree to take part.</span></label>
          <label class="check"><input type="checkbox" data-model="f.c2" ${f.c2 ? 'checked' : ''}><span><b>Optional, for speaking:</b> I agree that my voice is sent to the speech service for scoring. Raw audio is not stored.</span></label>
          <label class="check"><input type="checkbox" data-model="f.shared" ${f.shared ? 'checked' : ''}><span>This is a shared or laboratory device.</span></label>
        </div>
        <button class="btn primary block" data-act="register">Create account</button>
        <p class="small muted" style="text-align:center">Already registered? <a href="#" data-act="go" data-v="login">Sign in</a></p>`;
    } else if (S.view === 'forgot') {
      form = `<h1 class="h1">Reset your password</h1>
        <p class="muted">Enter your student email. We will send a reset link.</p>
        <div class="field"><label class="lbl" for="fe">Student email</label><input id="fe" class="input" type="email" data-model="f.email" value="${esc(f.email)}"></div>
        ${ui.sent ? `<div class="fb ok">If this email is registered, a reset link has been sent.</div>` : ''}
        <button class="btn primary block" data-act="sendReset">Send reset link</button>
        <p class="small" style="text-align:center"><a href="#" data-act="go" data-v="login">Back to sign in</a></p>`;
    } else {
      form = `<h1 class="h1">${admin ? 'Administrator sign in' : 'Welcome back'}</h1>
        <p class="muted">${admin ? 'For content managers and English validators.' : 'Sign in to continue practicing.'}</p>
        <div class="field"><label class="lbl" for="le">${admin ? 'Email' : 'Student email'}</label><input id="le" class="input" type="email" data-model="f.email" value="${esc(f.email)}" placeholder="name@school.edu.ph" data-enter="signIn"></div>
        <div class="field"><div class="row between"><label class="lbl" for="lp">Password</label><a class="small" href="#" data-act="go" data-v="forgot">Forgot password?</a></div><input id="lp" class="input" type="password" data-model="f.pw" data-enter="signIn"></div>
        <button class="btn primary block" data-act="signIn">Sign in</button>
        ${admin ? '' : `<p class="small muted" style="text-align:center">New here? <a href="#" data-act="go" data-v="register">Create an account</a></p>`}
`;
    }
    return `<div class="auth"><div class="auth-art-wrap">${art}</div><div><div class="auth-top"><span class="disp">English Skills Practice</span><p>NCF College of Computer Studies</p></div><div class="auth-form"><div class="stack screen" style="gap:16px;max-width:420px;width:100%">${form}</div></div></div></div>`;
  }

  /* ---------- setup (device check) ---------- */
  function setupView() {
    const ok = (b) => (b ? `<span class="chip ok">${icon('check', 14)} Ready</span>` : '<span class="chip">Not checked</span>');
    const step = (n, title, body, done) => `<div class="card stack"><div class="row between"><div class="row"><span class="stepn">${n}</span><h2 class="h3">${title}</h2></div>${ok(done)}</div>${body}</div>`;
    const net = ui.net;
    return `<div class="stack screen" style="max-width:640px">
      <div class="stack" style="gap:6px"><h1 class="h1">Let's check your device</h1><p class="muted">This takes about a minute. It makes sure speaking practice will work on this device.</p></div>
      <div class="steps"><span class="${ui.micOk ? 'on' : ''}"></span><span class="${ui.spkOk ? 'on' : ''}"></span><span class="${net && net.ok ? 'on' : ''}"></span></div>
      ${step(1, 'Microphone', `<p class="small muted">Tap the button and say “testing, one, two, three”.</p>
        <div class="row"><button class="btn ${ui.meter ? '' : 'primary'}" data-act="micTest">${icon('mic', 18)} ${ui.meter ? 'Stop test' : 'Test microphone'}</button>
        <div class="bar" style="flex:1;min-width:120px;height:12px"><i id="meter" style="width:0%"></i></div></div>
        <p class="tiny muted">Speech recognition in this browser: <b>${SR ? 'available' : 'not available. Use Chrome or Edge'}</b>.</p>
        ${ui.micErr ? `<div class="fb bad">The microphone is blocked. Click the lock icon in the address bar, allow the microphone, then try again.</div>` : ''}`, ui.micOk)}
      ${step(2, 'Speakers or headphones', `<p class="small muted">Play the sample and confirm you can hear it.</p>
        <div class="row"><button class="btn" data-act="spkTest">${icon('volume', 18)} Play sample</button><button class="btn ${ui.spkOk ? '' : 'primary'}" data-act="spkOk">I heard it</button></div>`, ui.spkOk)}
      ${step(3, 'Connection', `<p class="small muted">${S.platform === 'android' ? 'Speaking feedback needs internet. Listening, reading and writing work offline after you download them.' : 'The web version needs internet. Offline practice is available on the Android app.'}</p>
        <div class="row"><button class="btn" data-act="netTest">${icon('cloud', 18)} Check connection</button>
        ${net ? `<span class="small">${net.ok ? `Connected, response in ${net.ms} ms` : 'No connection. You can still practice downloaded topics.'}</span>` : ''}</div>`, net && net.ok)}
      <div class="row"><button class="btn primary" data-act="finishSetup">Start practicing</button><button class="btn ghost" data-act="finishSetup">Skip for now</button></div>
    </div>`;
  }

  /* ---------- student views ---------- */
  function skillStats(k) {
    const a = liveAttempts().filter((x) => x.skill === k);
    return { n: a.length, acc: pct(a.filter((x) => x.ok).length, a.length) };
  }
  function homeView() {
    const first = (S.user?.name || 'there').split(' ')[0];
    const h = new Date().getHours();
    const greet = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    const words = Object.entries(S.practice).sort((a, b) => b[1] - a[1]);
    const todayN = liveAttempts().filter((a) => a.at.slice(0, 10) === now().slice(0, 10)).length;
    const last = S.last, rec = recommend(), due = dueWords();
    const sameAsRec = rec && last && rec.skill === last.skill && rec.topic === last.topic;
    return `<div class="stack screen" style="gap:32px">
      <div class="hero">
      <div class="stack" style="gap:6px"><p class="muted">${greet}, ${esc(first)}</p><h1 class="h1">What will you practice today?</h1></div>
      ${rec ? `<button class="card tap row between nextcard" data-act="start" data-level="rec" data-skill="${rec.skill}" data-topic="${rec.topic}">
        <div class="stack" style="gap:4px"><div class="small eyebrow">${icon('target', 14)} Practice next</div><div class="h3 disp">${D.SKILLS[rec.skill].name} <span class="muted" style="font-weight:500">${D.TOPICS[rec.topic].name}</span></div><div class="small muted">${esc(recReason(rec))}</div></div>${icon('chev')}</button>` : ''}
      </div>
      ${last && !sameAsRec ? `<button class="card tap row between" data-act="start" data-skill="${last.skill}" data-topic="${last.topic}">
        <div><div class="small muted">Continue</div><div class="h3 disp">${D.SKILLS[last.skill].name} <span class="muted" style="font-weight:500">${D.TOPICS[last.topic].name}</span></div></div>${icon('chev')}</button>` : ''}
      <div class="contents">
        ${['speaking', 'listening', 'reading', 'writing'].map((k) => {
          const st = skillStats(k), lock = k === 'speaking' && S.offline;
          return `<button class="crow" data-act="pickSkill" data-v="${k}">
            <span class="tl" aria-hidden="true">${D.SKILLS[k].name[0]}</span><span class="cname">${D.SKILLS[k].name}</span>
            <span class="cdesc">${D.SKILLS[k].desc}</span>
            <span class="cmeta">${lock ? `<span class="chip off">${icon('wifiOff', 12)} Online only</span>` : st.n ? `${st.acc}% correct` : ''}${icon('chev', 18)}</span></button>`;
        }).join('')}
      </div>
      <div class="grid two">
        <section class="stack">
          <div class="section-h"><h2 class="h3">My practice words</h2>${words.length ? `<span class="small muted">${words.length}</span>` : ''}</div>
          ${words.length ? `<div class="words">${words.slice(0, 10).map(([w]) => `<button class="w bad" data-act="say" data-w="${esc(w)}" title="Hear it">${esc(w)}<span class="tiny muted" style="font-family:var(--body);margin-left:6px">${dueLabel(w)}</span></button>`).join('')}</div>
            <div><button class="btn primary" data-act="start" data-skill="speaking" data-topic="practice" ${S.offline || !due.length ? 'disabled' : ''}>${icon('target', 18)} ${due.length ? `Review ${due.length} due word${due.length > 1 ? 's' : ''}` : 'Nothing due today'}</button></div>
            <p class="tiny muted">Words come back after 1, 3, 7 and 14 days, and start over after a mistake.</p>`
            : '<p class="small muted">Words you mispronounce in speaking practice are collected here. Each one comes back for review after 1, 3, 7 and 14 days, starts over after a mistake, and leaves the list after four correct reviews.</p>'}
        </section>
        <section class="stack">
          <div class="section-h"><h2 class="h3">Today</h2></div>
          <div class="row" style="gap:32px"><div class="kpi"><b>${todayN}</b><span class="small muted">items practiced</span></div>${S.platform === 'android' ? `<div class="kpi"><b>${Object.keys(S.downloads).length}</b><span class="small muted">topics saved offline</span></div>` : `<div class="kpi"><b>${Object.keys(S.practice).length}</b><span class="small muted">practice words</span></div>`}</div>
          <p class="small muted">Your records are private. There is no ranking or leaderboard.</p>
        </section>
      </div>
    </div>`;
  }
  function topicsView() {
    const k = ui.skill, rec = recommend();
    return `<div class="stack screen">
      <div class="stack" style="gap:6px"><h1 class="h1">Choose a topic</h1><p class="muted">${D.SKILLS[k].desc}.</p></div>
      <div class="stack" style="gap:8px"><span class="lbl">Difficulty</span>
        <div class="row" role="group" aria-label="Difficulty" style="gap:8px;flex-wrap:wrap">${[['rec', 'Recommended'], ['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']].map(([v, l]) => `<button class="btn small ${S.level === v ? 'primary' : ''}" data-act="level" data-v="${v}" aria-pressed="${S.level === v}">${l}</button>`).join('')}</div>
        <span class="small muted">${S.level === 'rec' ? 'Recommended picks items that fit your recent answers.' : `Showing ${D.LEVELS[S.level].name.toLowerCase()} items only.`} All levels are open.</span></div>
      ${Object.entries(D.TOPICS).map(([t, info]) => {
        const n = inLevel(k, t, S.level).length, dl = S.downloads[pkgKey(k, t)], isRec = rec && rec.skill === k && rec.topic === t;
        const blocked = S.offline && (k === 'speaking' || !dl);
        const why = k === 'speaking' ? 'Needs internet for pronunciation feedback' : 'Download this topic to use it offline';
        return `<button class="card tap row" data-act="start" data-skill="${k}" data-topic="${t}" ${blocked || !n ? 'disabled' : ''} style="text-align:left;${blocked ? 'opacity:.55' : ''}">
          <div style="flex:1" class="stack" ><div class="row" style="gap:8px"><span class="disp h3" style="font-weight:700">${info.name}</span>${isRec ? '<span class="chip ai">Practice next</span>' : ''}${dl && S.platform === 'android' ? `<span class="chip ok">${icon('download', 12)} Saved offline</span>` : ''}</div>
          <span class="small muted">${blocked ? why : info.desc}</span>
          <span class="seal tiny">${seal(18)} ${n} ${S.level === 'rec' ? 'validated' : D.LEVELS[S.level].name.toLowerCase()} item${n === 1 ? '' : 's'}</span></div>${blocked ? icon('lock') : icon('chev')}</button>`;
      }).join('')}
      ${k === 'speaking' ? `<button class="card tap row ownscript" data-act="go" data-v="ownscript" ${S.offline ? 'disabled' : ''} style="text-align:left;${S.offline ? 'opacity:.55' : ''}">
        <div style="flex:1" class="stack"><span class="disp h3" style="font-weight:700">Your own script</span>
        <span class="small muted">${S.offline ? 'Needs internet for pronunciation feedback' : 'Practice the text you need to say: your report, defense opening or interview answer.'}</span>
        <span class="tiny muted row" style="gap:5px">${icon('shield', 14)} Private: your text is not saved or shared.</span></div>${S.offline ? icon('lock') : icon('chev')}</button>` : ''}
    </div>`;
  }
  function ownScriptView() {
    const n = ownItems().length;
    return `<div class="stack screen" style="gap:16px;max-width:720px">
      <div class="stack" style="gap:6px"><h1 class="h1">Your own script</h1>
        <p class="muted">Type or paste what you need to say. You will practice it one sentence at a time and see which words to work on.</p></div>
      <div class="card stack">
        <label class="lbl" for="own">Your text</label>
        <textarea id="own" class="input" data-act="ownInput" maxlength="${OWN_MAX}" rows="6" placeholder="Good morning, panel members. Our capstone project is a web and mobile application that helps students practice English.">${esc(ownText)}</textarea>
        <div class="row between small muted"><span>Up to 8 sentences are practiced.</span><span>${ownText.length} / ${OWN_MAX}</span></div>
      </div>
      <p class="small muted row" style="gap:6px;align-items:flex-start;flex-wrap:nowrap">${icon('shield', 16)}<span>Your text is sent to the speech service only while you record. It is not saved, not added to your records and not seen by instructors. Words you mispronounce go to My practice words.</span></p>
      <div><button class="btn primary" data-act="start" data-skill="speaking" data-topic="own" ${n ? '' : 'disabled'}>${icon('mic', 18)} Practice ${n ? n + ' sentence' + (n > 1 ? 's' : '') : 'this text'}</button></div>
    </div>`;
  }
  /* the dictionary entry: headword with syllable dots, respelling, part of speech, definition */
  function entryHead(it, o = {}) {
    const key = norm(it.text), e = D.DICT[key];
    const single = it.text && !/\s/.test(it.text.trim());
    const topic = it.topic === 'practice' ? 'My practice words' : it.topic === 'own' ? 'Your own script' : D.TOPICS[it.topic] ? D.TOPICS[it.topic].name : '';
    const meta = o.meta === false ? '' : `<div class="entry-meta"><span>${esc(topic)}${it.career ? ' <span class="career">· Career English</span>' : ''}${courseTag(it)}${diffTag(it)}</span>${it.status === 'validated' ? sealLabel() : it.topic === 'practice' ? '<span>From your mistakes</span>' : it.topic === 'own' ? `<span class="row" style="gap:5px">${icon('shield', 14)} Private · not saved</span>` : ''}</div>`;
    if (single && e) {
      return `${meta}<div class="hw">${e.syl.split('·').map(esc).join('<span class="dot">·</span>')}</div>
        <div class="pron">${esc(e.pr)}<em>${esc(e.pos)}</em></div><div class="def">${esc(e.def)}</div>`;
    }
    return `${meta}<div class="hw ${single ? '' : 'sentence'}">${esc(it.text)}</div>`;
  }
  function scaleBar(v, ok) {
    const t = (x, l) => `<span class="tick" style="left:${x}%"><span>${l}</span></span>`;
    return `<div class="scale" role="img" aria-label="Score ${v} out of 100"><i class="${ok ? 'ok' : 'bad'}" style="width:${v}%"></i>${t(0, '0')}${t(50, '50')}${t(80, '80 clear')}${t(100, '100')}</div>`;
  }
  function speakingBody(it) {
    const consent = S.user?.voiceConsent;
    const status = {
      idle: 'Tap the microphone and say it clearly.',
      listening: ui.ready ? 'Listening… speak now.' : 'Starting the microphone…',
      done: 'Tap the microphone to try again.',
      nospeech: 'No speech was heard. Move closer to the microphone and try again.',
      unsupported: 'This browser does not support speech practice. Use Chrome or Edge.',
      error: 'The microphone is blocked or unavailable. Allow the microphone in the address bar, then try again.'
    }[ui.rec];
    const live = ui.rec === 'listening';
    const bad = (ui.words || []).filter((w) => !w.ok);
    const tips = bad.map((w) => { const e = D.DICT[norm(w.word)]; return `<div><b>${esc(w.word)}</b><span>${e ? esc(e.tip) : 'Play the correct version, then your recording, and listen for the difference.'}</span></div>`; }).join('');
    return `<div class="entry">${entryHead(it)}
        <div class="row" style="gap:8px;margin-top:12px"><button class="btn small" data-act="say" data-w="${esc(it.text)}">${icon('volume', 16)} Hear it</button><button class="btn small" data-act="say" data-w="${esc(it.text)}" data-rate="0.6">${icon('volume', 16)} Slowly</button></div>
      </div>
      ${consent ? `<div class="stack" style="align-items:center;gap:10px;padding:8px 0">
        ${live ? '<canvas id="wave" class="wave" width="440" height="96"></canvas>' : ''}
        <button class="mic ${live ? 'live' : ''}${ui.rec === 'done' ? ' sm' : ''}" data-act="mic" aria-label="${live ? 'Stop' : 'Start speaking'}" ${S.offline ? 'disabled' : ''}>${icon(live ? 'x' : 'mic', 38)}</button>
        <p id="recStatus" class="small muted" style="text-align:center;max-width:36ch" aria-live="polite">${S.offline ? 'You are offline. Speaking feedback needs internet.' : status}</p>
        ${live ? `<p id="interim" class="small" style="min-height:1.5em;font-style:italic">${ui.interim ? '“' + esc(ui.interim) + '”' : ''}</p>` : ''}
      </div>` : `<div class="fb bad">Speaking practice needs your voice consent. <a href="#" data-act="go" data-v="settings">Open settings</a> to turn it on. You can still use the other skills.</div>`}
      ${ui.rec === 'done' ? `<div id="result" class="card stack" style="gap:16px;animation:pop .35s var(--ease)">
        <div><div class="score-row"><span class="small muted">Pronunciation score</span><b>${ui.score}</b></div>${scaleBar(ui.score, ui.ok)}
          <div class="measure"><span>Accuracy</span><b>${ui.score}</b><span>Completeness</span><b>${ui.completeness}</b></div></div>
        <div class="words">${ui.words.map((w) => `<button class="w ${w.ok ? 'ok' : 'bad'}" data-act="say" data-w="${esc(w.word)}" title="Hear this word" aria-label="${esc(w.word)}, ${w.ok ? 'correct' : 'practice again'}">${esc(w.word)}</button>`).join('')}</div>
        <div class="stack" style="gap:8px"><span class="small" style="font-weight:700">${IOS ? 'Listen to the correct version' : 'Listen and compare'}</span>
          <div class="compare"${IOS ? ' style="grid-template-columns:1fr"' : ''}>${IOS ? '' : `<button class="btn" data-act="playMine" ${ui.myAudio ? '' : 'disabled'}>${icon('play', 18)} My recording<span class="tiny">${ui.myAudio ? 'kept on this device only' : 'not available for this attempt'}</span></button>`}
          <button class="btn" data-act="say" data-w="${esc(it.text)}" data-rate="0.85">${icon('volume', 18)} Correct version<span class="tiny">model audio</span></button></div></div>
        ${bad.length ? `<div class="stack" style="gap:6px"><span class="small" style="font-weight:700">Sound tips</span><div class="tips">${tips}</div>
</div>` : ''}
        <div class="fb ${ui.ok ? 'ok' : 'bad'}">${ui.ok ? '<b>Clear pronunciation.</b> Well done.' : `<b>Practice again:</b> ${bad.map((w) => esc(w.word)).join(', ')}. ${ui.topic === 'practice' ? '' : 'Added to My practice words.'}`}</div>
        <p class="tiny muted">Heard: “${esc(ui.heard)}”. Your recording is deleted when you leave this item.</p>
      </div>` : ''}`;
  }
  function listeningBody(it) {
    return `<div class="entry-meta"><span>${esc(D.TOPICS[it.topic].name)}${it.career ? ' <span class="career">· Career English</span>' : ''}${courseTag(it)}${diffTag(it)}</span>${sealLabel()}</div>
      <div class="card stack" style="align-items:center;gap:14px;padding:26px 18px">
        <div class="row" style="gap:12px;justify-content:center">
          <button class="mic" data-act="play" aria-label="Play audio">${icon('play', 34)}</button>
          <button class="btn" data-act="play" data-rate="0.6">${icon('volume', 18)} Play slowly</button>
        </div>
        <span class="small muted">Played ${ui.plays} time${ui.plays === 1 ? '' : 's'}. Play as many times as you need.</span>
      </div>
      <div class="field"><label class="lbl" for="ans">Type what you heard</label>
      <input id="ans" class="input" data-model="answer" value="${esc(ui.answer)}" ${ui.checked ? 'disabled' : ''} placeholder="Type here" data-enter="check" autocomplete="off" spellcheck="false"></div>
      ${ui.checked ? `<div class="words">${ui.words.map((w) => `<span class="w ${w.ok ? 'ok' : 'bad'}" aria-label="${esc(w.word)}, ${w.ok ? 'correct' : 'missed'}">${esc(w.word)}</span>`).join('')}</div>
        ${D.DICT[norm(it.text)] ? `<div class="entry">${entryHead(it, { meta: false })}</div>` : ''}` : ''}`;
  }
  function readingBody(it) {
    const terms = D.GLOSSARY;
    const words = it.passage.split(' ').map((w) => {
      const key = norm(w);
      return `<span class="tw ${terms[key] ? 'term' : ''}" data-act="${terms[key] ? 'gloss' : 'say'}" data-w="${esc(key)}">${esc(w)}</span>`;
    }).join(' ');
    // Hard level: the passage hides when the question begins (reading for recall); looking back is allowed and recorded.
    const hard = D.levelOf(it) === 'hard';
    const lvl = it.lvl ? ` <span class="course">· ${D.COMPREHENSION[it.lvl]} question</span>` : '';
    const meta = `<div class="entry-meta"><span>${esc(D.TOPICS[it.topic].name)}${courseTag(it)}${diffTag(it)}${lvl}</span>${sealLabel()}</div>`;
    if (hard && !ui.qStarted) {
      return meta + `<div class="card stack" style="gap:10px"><span class="small muted">Hard level: read carefully. The passage hides when the question appears.</span>
        <p class="passage">${words}</p>
        ${ui.gloss ? `<div class="gloss"><b>${esc(ui.gloss)}</b>: ${esc(terms[ui.gloss])}</div>` : ''}</div>
        <button class="btn primary" data-act="qstart">I'm ready for the question ${icon('chev', 18)}</button>`;
    }
    if (hard && !ui.showP && !ui.checked) {
      return meta + `<div class="card row between" style="gap:12px"><span class="small muted">The passage is hidden. Answer from what you remember.</span>
          <button class="btn small" data-act="showp">Show passage again</button></div>` + question();
    }
    return meta + `
      <div class="card stack" style="gap:10px">
        ${hard && ui.lookedBack && !ui.checked ? '<span class="tiny muted">You looked back at the passage. This is noted in your results.</span>' : ''}
        <div class="row between"><span class="small muted">Read the passage. Tap any word to hear it; underlined words show a definition.</span><button class="btn small" data-act="say" data-w="${esc(it.passage)}">${icon('volume', 16)} Read aloud</button></div>
        <p class="passage">${words}</p>
        ${ui.gloss ? `<div class="gloss"><b>${esc(ui.gloss)}</b>: ${esc(terms[ui.gloss])} <button class="btn ghost small" data-act="say" data-w="${esc(ui.gloss)}">${icon('volume', 14)} Hear</button></div>` : ''}
      </div>` + question();
    function question() {
      return `<h2 class="h2">${esc(it.q)}</h2>
      <div class="stack" style="gap:10px">${it.opts.map((o, i) => {
        let cls = '';
        if (ui.checked) cls = i === it.a ? 'right' : i === ui.picked ? 'wrong' : '';
        return `<button class="opt ${cls}" data-act="pick" data-v="${i}" ${ui.checked ? 'aria-disabled="true"' : ''}>${String.fromCharCode(65 + i)}. ${esc(o)}</button>`;
      }).join('')}</div>`;
    }
  }
  function writingBody(it) {
    return `<div class="entry-meta"><span>${esc(D.TOPICS[it.topic].name)}${it.career ? ' <span class="career">· Career English</span>' : ''}${courseTag(it)}${diffTag(it)}</span>${sealLabel()}</div>` + writingInner(it);
  }
  function writingInner(it) {
    if (it.type === 'free') {
      const n = (ui.answer.match(/[A-Za-z']+/g) || []).length;
      return `<div class="card stack" style="gap:10px"><span class="small muted">Write your answer. You can type it, or write it on paper and take a photo.</span>
          <div class="target" style="font-size:clamp(18px,3.6cqi,24px);line-height:1.45">${esc(it.prompt)}</div></div>
        ${ui.photo ? `<div class="card stack" style="gap:8px"><img src="${ui.photo}" alt="Photo of your handwriting" class="hw-photo">
          <div class="fb">Check the text below against your paper and fix any word that was read wrongly, then check your writing. <span class="tiny muted">Mockup: type what you wrote. The full app fills this box from your photo with a handwriting recognition service; the photo is not stored.</span></div></div>` : ''}
        <div class="field"><label class="lbl" for="ans">${ui.photo ? 'Recognized text' : 'Your paragraph'}</label><textarea id="ans" class="input" rows="6" data-model="answer" ${ui.checked ? 'disabled' : ''} spellcheck="false" placeholder="Start writing here">${esc(ui.answer)}</textarea>
          <div class="row between tiny muted"><span>At least ${it.min} words</span><span class="wc">${n} words</span></div></div>
        ${ui.checked ? '' : `<label class="btn" style="align-self:flex-start">${icon('camera', 18)} ${ui.photo ? 'Retake photo' : 'Write on paper instead'}<input type="file" accept="image/*" capture="environment" data-photo hidden></label>`}`;
    }
    if (it.type === 'arrange') {
      return `<div class="card stack" style="gap:12px"><span class="small muted">Tap the words in the correct order to build the sentence.</span>
        <div class="tiles answer-line" aria-label="Your sentence">${ui.line.length ? ui.line.map((x, n) => `<button class="tilew" data-act="unplace" data-v="${n}" ${ui.checked ? 'disabled' : ''}>${esc(x.w)}</button>`).join('') : '<span class="small muted" style="padding:10px">Your sentence appears here</span>'}</div>
        <div class="tiles">${ui.pool.map((x, n) => `<button class="tilew" data-act="place" data-v="${n}" ${ui.checked ? 'disabled' : ''}>${esc(x.w)}</button>`).join('')}</div></div>`;
    }
    if (it.type === 'fix') {
      return `<div class="card stack" style="gap:10px"><span class="small muted">This sentence has one error. Retype it correctly.</span>
        <div class="target" style="font-size:clamp(22px,4.5cqi,30px)">${esc(it.wrong)}</div></div>
        <div class="field"><label class="lbl" for="ans">Corrected sentence</label><input id="ans" class="input" data-model="answer" value="${esc(ui.answer)}" ${ui.checked ? 'disabled' : ''} data-enter="check" autocomplete="off" spellcheck="false"></div>`;
    }
    const filled = ui.checked ? (ui.ok ? ui.answer : it.answers[0]) : '';
    return `<div class="card stack" style="gap:10px"><span class="small muted">Type the missing word.</span>
        <div class="target" style="font-size:clamp(22px,4.5cqi,32px);line-height:1.4">${esc(it.before)} <span class="blank">${esc(filled) || '&nbsp;'}</span> ${esc(it.after)}</div>
        <span class="small muted">Hint: ${esc(it.hint)}</span></div>
      <div class="field"><label class="lbl" for="ans">Missing word</label><input id="ans" class="input" data-model="answer" value="${esc(ui.answer)}" ${ui.checked ? 'disabled' : ''} placeholder="Type the missing word" data-enter="check" autocomplete="off" spellcheck="false"></div>`;
  }
  function activityView() {
    const it = cur(); if (!it) return homeView();
    const n = ui.list.length, done = ui.idx + (ui.checked ? 1 : 0);
    const body = { speaking: speakingBody, listening: listeningBody, reading: readingBody, writing: writingBody }[ui.skill](it);
    let fb = '';
    if (ui.checked && ui.skill !== 'speaking') {
      let detail = it.why || '';
      if (ui.skill === 'listening') detail = ui.ok ? 'You typed it exactly.' : `The audio said: “${it.text}”.`;
      if (!ui.ok && it.type === 'arrange') detail = `Correct order: “${it.sentence}”. ${it.why}`;
      if (!ui.ok && it.type === 'fix') detail = `Correct: “${it.correct || it.answers[0][0].toUpperCase() + it.answers[0].slice(1) + '.'}” ${it.why}`;
      fb = `<div class="fb ${ui.ok ? 'ok' : 'bad'}"><b>${it.type === 'free' ? (ui.grammar.length ? `${ui.grammar.length} thing${ui.grammar.length > 1 ? 's' : ''} to check.` : 'No problems found.') : ui.ok ? 'Correct.' : 'Not quite.'}</b> ${esc(detail)}</div>`;
    }
    if (ui.checked && ui.grammar && ui.grammar.length) {
      fb += `<div class="card stack gcheck" style="gap:8px"><div class="small" style="font-weight:700">Grammar check</div>
        ${ui.grammar.map((g) => `<div class="small">${esc(g.msg)}${g.bad ? ` <span class="gbad">${esc(g.bad)}</span> →` : ''} <b>${esc(g.fix)}</b></div>`).join('')}
        <div class="tiny muted">${it.type === 'free' ? 'Explanations come from the grammar checker. Free writing is not marked right or wrong.' : 'Explanations come from the grammar checker. The validated answer key decides right or wrong.'}</div></div>`;
    }
    const showCheck = (ui.skill === 'listening' || ui.skill === 'writing') && !ui.checked;
    const last = ui.idx >= n - 1;
    return `<div class="stack" style="gap:16px;max-width:720px">
      <div class="stack" style="gap:8px"><div class="row between small muted"><span>Item ${ui.idx + 1} of ${n}</span><span>${ui.results.filter((r) => r.ok).length} correct so far</span></div>
      <div class="bar"><i style="width:${pct(done, n)}%"></i></div></div>
      <div class="stack screen" style="gap:16px" key="${it.id}">${body}</div>
      ${fb}
      <div class="row" style="gap:10px">
        ${showCheck ? `<button class="btn primary" data-act="check" style="flex:1">Check answer</button>` : ''}
        ${ui.skill === 'speaking' && ui.checked ? `<button class="btn" data-act="retry" style="flex:1">${icon('refresh', 18)} Try again</button>` : ''}
        ${ui.checked ? `<button class="btn primary" data-act="next" style="flex:1">${last ? 'Finish' : 'Next'} ${icon('chev', 18)}</button>` : ''}
        ${!ui.checked ? `<button class="btn ghost" data-act="skip">Skip</button>` : ''}
      </div>
    </div>`;
  }
  function resultsView() {
    const r = ui.results || [];
    const ok = r.filter((x) => x.ok).length;
    const avg = r.length ? Math.round(r.reduce((a, x) => a + (x.score || 0), 0) / r.length) : 0;
    const sp = ui.skill === 'speaking';
    return `<div class="stack" style="gap:20px;max-width:720px">
      <div class="stack" style="align-items:center;text-align:center;gap:12px;padding:20px 0;animation:pop .4s ease-out">
        <div class="donebadge">${icon('check', 40)}</div>
        <h1 class="h1">Activity complete</h1>
        <p class="muted" style="font-size:18px">${sp ? `Average pronunciation score: <b>${avg}</b> of 100` : `You answered <b>${ok} of ${r.length}</b> correctly.`}</p>
      </div>
      <div class="card stack" style="gap:0;padding:6px 18px">
        ${r.length ? r.map((x) => `<div class="row between review"><div style="min-width:0;flex:1"><div style="font-weight:700">${esc(x.label)}</div>${x.lookedBack ? '<div class="tiny muted">Looked back at the passage</div>' : ''}${x.answer ? `<div class="small muted">${sp ? 'Heard' : 'Your answer'}: ${esc(x.answer)}</div>` : '<div class="small muted">Skipped</div>'}</div>
          <span class="chip ${x.ok ? 'ok' : 'bad'} r">${x.ok ? icon('check', 12) : icon('x', 12)} ${sp ? x.score : x.ok ? 'Correct' : 'Review'}</span></div>`).join('') : '<p class="empty">No items answered.</p>'}
      </div>
      ${sp && dueWords().length ? `<div class="card soft row between"><span class="small"><b>${dueWords().length} word${dueWords().length > 1 ? 's' : ''}</b> due in My practice words.</span><button class="btn small primary" data-act="start" data-skill="speaking" data-topic="practice">Review them now</button></div>` : ''}
      <div class="row" style="gap:10px"><button class="btn primary" data-act="start" data-skill="${ui.skill}" data-topic="${ui.topic}" style="flex:1">${icon('refresh', 18)} Practice again</button>
        <button class="btn" data-act="go" data-v="home" style="flex:1">Choose another skill</button></div>
    </div>`;
  }
  /* ---------- render ---------- */
  const VIEWS = { setup: setupView, home: homeView, topics: topicsView, ownscript: ownScriptView, activity: activityView, results: resultsView };
  const AUTH = ['login', 'register', 'forgot'];
  /* Laptop demo: shrink the phone frame (390x844 + border) so the whole phone fits the screen. */
  function fitPhone() {
    const f = $('.stage.android .frame'); if (!f || APP_MODE) return;
    const h = innerHeight - ($('#demo').offsetHeight || 0) - 52, w = innerWidth - 24; // 52 = stage padding 24+24, plus 4 spare
    f.style.zoom = Math.min(1, h / 864, w / 410).toFixed(3);
  }
  addEventListener('resize', () => fitPhone());
  function render(keepScroll) {
    const main0 = $('.main'); const y = window.scrollY, my = main0 ? main0.scrollTop : 0;
    document.body.classList.toggle('still', !S.motion);
    document.body.classList.toggle('settle', !!keepScroll);
    document.body.classList.toggle('app', APP_MODE);
    if (APP_MODE) $('#demo').hidden = true; else $('#demo').innerHTML = demoBar();
    const stage = $('#stage');
    stage.className = 'stage' + (S.platform === 'android' ? ' android' : '');
    if (!S.user || AUTH.includes(S.view)) {
      if (!AUTH.includes(S.view)) S.view = 'login';
      stage.innerHTML = `<div class="frame"><div class="shell auth-shell${S.big ? ' big' : ''}"><div class="main">${authView()}</div></div></div>`;
    } else {
      if ((S.view === 'activity' || S.view === 'results') && !ui.list) S.view = 'home';
      if (S.view === 'topics' && !ui.skill) S.view = 'home';
      const isAdmin = S.view.startsWith('admin-');
      if (isAdmin && S.role !== 'admin') S.view = 'home';
      if (!isAdmin && S.role === 'admin') S.view = 'admin-content';
      const fn = VIEWS[S.view] || APP.views[S.view] || homeView;
      const wide = S.view.startsWith('admin-');
      const thumbs = ['topics', 'activity'].includes(S.view) && ui.skill && S.role !== 'admin';
      const tabs = thumbs ? `<nav class="thumbs" aria-label="Skills">${['speaking', 'listening', 'reading', 'writing'].map((k) => `<button class="thumb" data-act="pickSkill" data-v="${k}" ${ui.skill === k ? 'aria-current="true"' : ''} ${k === 'speaking' && S.offline ? 'disabled' : ''}>${D.SKILLS[k].name}</button>`).join('')}</nav>` : '';
      stage.innerHTML = `<div class="frame"><div class="shell${S.big ? ' big' : ''}">${side()}${tabs}<div class="main${thumbs ? ' has-thumbs' : ''}">${topBar()}
        ${S.offline ? `<div class="banner">${icon('wifiOff', 18)}<span>You are offline. Downloaded topics still work; results will sync when you reconnect.</span></div>` : ''}
        <div class="view${wide ? ' wide' : ''}">${fn()}</div></div>${bottom()}</div></div>`;
    }
    fitPhone();
    if (keepScroll) { window.scrollTo(0, y); const m = $('.main'); if (m) m.scrollTop = my; } else { window.scrollTo(0, 0); }
    if (ui.scrollResult) {
      ui.scrollResult = false; const r = $('#result');
      if (r) { const m = $('.main'); if (S.platform === 'android' && m) m.scrollTop += r.getBoundingClientRect().top - m.getBoundingClientRect().top - 80; else window.scrollTo({ top: window.scrollY + r.getBoundingClientRect().top - 90, behavior: 'smooth' }); }
    }
    const focusEl = $('#ans'); if (focusEl && !focusEl.disabled && keepScroll !== 'nofocus' && S.view === 'activity') focusEl.focus({ preventScroll: true });
  }

  /* ---------- actions ---------- */
  function setModel(path, val) {
    const parts = path.split('.'); let o = ui;
    for (let i = 0; i < parts.length - 1; i++) o = o[parts[i]] || (o[parts[i]] = {});
    o[parts[parts.length - 1]] = val;
  }
  const A = {
    go: (el) => { const v = el.dataset.v; if (v === 'setup') setUi({}); if (AUTH.includes(v)) setUi({ f: ui.f || {} }); go(v); },
    platform: (el) => { S.platform = el.dataset.v; if (S.platform === 'web' && S.offline) { S.offline = false; if (pending()) S.attempts.forEach((a) => { a.synced = true; }); } if (S.platform === 'android' && S.role === 'admin') { S.role = 'student'; if (S.user) { S.user = null; S.view = 'login'; } } save(); render(); },
    role: (el) => { if (S.role === el.dataset.v) return; stopAll(); S.role = el.dataset.v; S.user = null; S.view = 'login'; setUi({}); save(); render(); },
    offline: (el) => setOffline(el.checked),
    motion: (el) => { S.motion = el.checked; save(); render(true); },
    big: (el) => { S.big = el.checked; save(); render(true); },
    sound: (el) => { S.sound = el.checked; save(); render(true); if (el.checked) sfx('right'); },
    reset: () => { if (!confirm('Reset everything? This clears accounts, records and edits on this device.')) return; stopAll(); localStorage.removeItem(KEY); Object.keys(S).forEach((k) => delete S[k]); Object.assign(S, fresh()); setUi({}); render(); },
    signIn: () => {
      const f = ui.f || {};
      const email = f.email || (S.role === 'admin' ? 'admin@school.edu.ph' : 'student@school.edu.ph');
      const keep = S.user && S.user.email === email ? S.user : null;
      S.user = keep || (S.role === 'admin'
        ? { name: 'Content Administrator', email, program: 'Administrator' }
        : { name: f.name || 'Juan Dela Cruz', email, program: 'BS Information Technology', voiceConsent: true, shared: false });
      setUi({}); S.view = S.role === 'admin' ? 'admin-content' : S.micChecked ? 'home' : 'setup'; save(); render();
    },
    register: () => {
      const f = ui.f || {};
      if (!f.name || !f.email || !f.program) { toast('Please complete your name, email and program.'); return; }
      if (!f.c1) { toast('Please confirm that you agree to take part in the study.'); return; }
      S.user = { name: f.name, email: f.email, program: f.program, voiceConsent: !!f.c2, shared: !!f.shared };
      setUi({}); S.view = 'setup'; save(); render(); toast('Account created.');
    },
    sendReset: () => { if (!(ui.f && ui.f.email)) { toast('Enter your email first.'); return; } ui.sent = true; render(true); },
    signOut: () => { ownText = '';
      if (pending() && !confirm(`${pending()} record(s) have not synced yet. Sign out anyway? They stay on this device.`)) return;
      stopAll(); S.user = null; S.view = 'login'; setUi({}); save(); render();
    },
    micTest: async () => {
      if (ui.meter) { stopAll(); ui.meter = false; render(true); return; }
      ui.micErr = false;
      try {
        ui.meter = true; render(true);
        await openMeter((buf) => {
          const peak = Math.max(...buf) / 255; const m = $('#meter'); if (m) m.style.width = Math.round(peak * 100) + '%';
          if (peak > 0.45 && !ui.micOk) { ui.micOk = true; stopAll(); ui.meter = false; render(true); toast('Microphone is working.'); }
        });
      } catch (e) { ui.meter = false; ui.micErr = true; render(true); }
    },
    spkTest: () => speak('Your speakers are working.'),
    spkOk: () => { ui.spkOk = true; render(true); },
    netTest: async () => {
      if (S.offline) { ui.net = { ok: false }; render(true); return; }
      const t = performance.now();
      try { await fetch('index.html?ping=' + Date.now(), { cache: 'no-store' }); ui.net = { ok: true, ms: Math.round(performance.now() - t) }; } catch (e) { ui.net = { ok: false }; }
      render(true);
    },
    finishSetup: () => { stopAll(); S.micChecked = true; setUi({}); go('home'); },
    pickSkill: (el) => {
      const k = el.dataset.v; if (S.view === 'topics' && ui.skill === k) return;
      if (k === 'speaking' && S.offline) { toast('Speaking needs internet for pronunciation feedback.'); return; }
      stopAll(); setUi({ skill: k }); go('topics');
    },
    start: (el) => startSession(el.dataset.skill, el.dataset.topic, el.dataset.level || S.level),
    level: (el) => { S.level = el.dataset.v; save(); render(true); },
    accent: (el) => { S.accent = el.dataset.v; save(); render(true); speak('This is the model voice for listening and speaking practice.'); },
    voice: (el) => { S.voice = el.dataset.v; save(); render(true); speak('This is the model voice for listening and speaking practice.'); },
    say: (el) => speak(el.dataset.w, Number(el.dataset.rate) || 0.95),
    play: (el) => { speak(cur().text, Number(el.dataset.rate) || 0.95); ui.plays++; const s = $('.view .small.muted'); render('nofocus'); },
    playMine: () => { if (!ui.myAudio) return; if (playing) playing.pause(); playing = new Audio(ui.myAudio); playing.play().catch(() => toast('This browser could not play the recording.')); },
    mic: () => {
      if (ui.rec !== 'listening') return startRec();
      sfx('micOff');
      if (recog && ui.interim) { clearTimeout(endT); try { recog.stop(); } catch (e) { /* ignore */ } return; } // onend checks it
      ui.rec = 'idle'; stopCapture(); render(true);
    },
    demoSpeech: () => {
      const w = cur().text.replace(/[.,!?]/g, '').split(' ');
      if (w.length > 1) w[Math.min(1, w.length - 1)] = w[Math.min(1, w.length - 1)].slice(0, -2) + 'a';
      else w[0] = w[0].slice(0, Math.ceil(w[0].length * 0.7));
      evaluateSpeech(w.join(' '));
    },
    demoClear: () => evaluateSpeech(cur().text.replace(/[.,!?]/g, '')),
    retry: () => { resetItem(); render(true); },
    check: () => { if (!ui.checked) checkAnswer(); },
    next: () => nextItem(),
    skip: () => { stopCapture(); ui.results.push({ label: itemLabel(cur()), answer: '', ok: false, score: 0 }); nextItem(); },
    pick: (el) => {
      if (ui.checked) return; const it = cur(), i = Number(el.dataset.v);
      Object.assign(ui, { picked: i, checked: true, ok: i === it.a, score: i === it.a ? 100 : 0 });
      record(ui.ok, ui.score, it.opts[i]); render(true);
    },
    qstart: () => { ui.qStarted = true; render(true); },
    showp: () => { ui.showP = true; ui.lookedBack = true; render(true); },
    gloss: (el) => { ui.gloss = el.dataset.w; speak(el.dataset.w); render('nofocus'); },
    place: (el) => { const n = Number(el.dataset.v); ui.line.push(ui.pool.splice(n, 1)[0]); render(true); },
    unplace: (el) => { const n = Number(el.dataset.v); ui.pool.push(ui.line.splice(n, 1)[0]); render(true); },
    nextDay: () => { S.dayOffset = (S.dayOffset || 0) + 1; save(); render(true); toast(`Demo clock: day +${S.dayOffset}. ${dueWords().length} word${dueWords().length === 1 ? '' : 's'} due for review.`); },
    sync: () => syncNow(),
    dl: (el) => {
      const key = el.dataset.v; let done = 0; ui.dl = ui.dl || {}; ui.dl[key] = 0; render(true);
      // Keep the progress here: leaving the screen clears ui, and the download must still finish.
      const t = setInterval(() => {
        done += 20; (ui.dl = ui.dl || {})[key] = done;
        if (done >= 100) { clearInterval(t); delete ui.dl[key]; S.downloads[key] = now(); save(); toast('Saved for offline use.'); }
        if (S.view === 'downloads') render(true);
      }, 220);
    },
    dlRemove: (el) => { delete S.downloads[el.dataset.v]; save(); render(true); },
    voiceConsent: (el) => { S.user.voiceConsent = el.checked; save(); render(true); toast(el.checked ? 'Voice consent turned on.' : 'Voice consent turned off. Speaking practice is paused.'); },
    shared: (el) => { S.user.shared = el.checked; if (el.checked) S.downloads = {}; save(); render(true); }
  };

  // Touch ripple: press feedback on buttons, cards and tabs (off with Motion or reduced motion).
  document.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.bottom button, .crow, .card.tap, .thumb')) sfx('tap');
    if (!S.motion || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = e.target.closest('.btn, .card.tap, .crow, .opt, .bottom button, .tilew, .iconbtn');
    if (!el || el.disabled) return;
    const r = el.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2;
    const sp = document.createElement('span'); sp.className = 'ripple';
    sp.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    el.appendChild(sp); setTimeout(() => sp.remove(), 600);
  });
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
    if (el.tagName === 'A') e.preventDefault();
    const f = A[el.dataset.act]; if (f) f(el, e);
  });
  document.addEventListener('input', (e) => {
    if (e.target.id === 'own') {
      ownText = e.target.value.slice(0, OWN_MAX);
      const n = ownItems().length, b = $('[data-topic="own"]'), c = e.target.parentElement.querySelector('.between span:last-child');
      if (c) c.textContent = `${ownText.length} / ${OWN_MAX}`;
      if (b) { b.disabled = !n; b.lastChild.textContent = ` Practice ${n ? n + ' sentence' + (n > 1 ? 's' : '') : 'this text'}`; }
      return;
    }
    const el = e.target; if (!el.dataset || !el.dataset.model) return;
    setModel(el.dataset.model, el.type === 'checkbox' ? el.checked : el.value);
    const wc = el.id === 'ans' && $('.wc'); if (wc) wc.textContent = `${(el.value.match(/[A-Za-z']+/g) || []).length} words`;
  });
  document.addEventListener('change', (e) => {
    if (e.target.dataset && e.target.dataset.photo !== undefined && e.target.files[0]) {
      if (ui.photo) URL.revokeObjectURL(ui.photo);
      ui.photo = URL.createObjectURL(e.target.files[0]); render(true); return;
    }
    const el = e.target; if (el.tagName === 'SELECT' && el.dataset.model) setModel(el.dataset.model, el.value);
  });
  document.addEventListener('keydown', (e) => {
    const el = e.target;
    if (e.key === 'Enter' && el.dataset && el.dataset.enter) { e.preventDefault(); const f = A[el.dataset.enter]; if (f) f(el); }
  });
  window.addEventListener('online', () => { if (S.offline) return; if (pending()) syncNow(); });

  const APP = window.APP = { S, ui, setUi, save, render, go, esc, icon, toast, norm, pct, fmtDate, itemLabel, actions: A, views: {}, D, pending, pkgKey, validatedIn, skillStats, liveAttempts, SKILL_ICON };
  document.addEventListener('DOMContentLoaded', () => render());
})();
