(() => {
  const grid = document.getElementById("grid");
  const modal = document.getElementById("modal");
  const $ = (sel) => modal.querySelector(sel);
  const solved = new Set(JSON.parse(safeGet("noni-solved") || "[]"));

  // ---------- 一覧（ズーム画像）を並べる ----------
  PUZZLES.forEach((p, i) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <button class="tile${solved.has(i) ? " solved" : ""}" type="button" aria-label="謎 ${i + 1} を開く">
        <img src="${p.thumb || p.image}" alt="" loading="lazy" draggable="false">
        <span class="badge">No.${i + 1}</span>
      </button>`;
    const img = li.querySelector("img");
    if (p.thumb) {
      li.querySelector(".tile").classList.add("has-thumb");
    } else {
      img.style.setProperty("--zoom", p.zoom ?? 3);
      img.style.transformOrigin = p.focus ?? "50% 50%";
      img.style.objectPosition = p.focus ?? "50% 50%";
    }
    li.querySelector(".tile").addEventListener("click", () => openPuzzle(i));
    grid.appendChild(li);
  });

  // ---------- 謎を開く ----------
  let current = -1;
  function openPuzzle(i) {
    const p = PUZZLES[i];
    current = i;
    $(".modal-no").textContent = `No.${i + 1}`;
    $(".modal-title").textContent = p.title ?? "";
    const img = $(".modal-img img");
    img.src = p.image;
    img.alt = p.title ?? "";
    img.style.setProperty("--zoom", p.zoom ?? (p.thumb ? 1 : 3));
    img.style.transformOrigin = p.focus ?? "50% 50%";
    img.style.animation = "none"; void img.offsetWidth; img.style.animation = "";
    $(".modal-q").textContent = p.question ?? "";
    $(".hint-box").hidden = true;
    $(".hint-box").textContent = p.hint ?? "";
    $(".hint-btn").hidden = !p.hint;
    $(".ans-box").hidden = true;
    $(".ans-btn").hidden = !p.answer;
    $(".ans").textContent = p.answer ?? "";
    $(".explain").textContent = p.explain ?? "";
    modal.showModal();
    modal.scrollTop = 0;
    bgm.play();
  }

  $(".hint-btn").addEventListener("click", () => { $(".hint-box").hidden = false; });
  $(".ans-btn").addEventListener("click", () => {
    $(".ans-box").hidden = false;
    $(".ans-box").scrollIntoView({ behavior: "smooth", block: "nearest" });
    chime();
    solved.add(current);
    safeSet("noni-solved", JSON.stringify([...solved]));
    grid.children[current]?.querySelector(".tile").classList.add("solved");
  });
  $(".close").addEventListener("click", () => modal.close());
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });

  // ---------- BGM ----------
  // audio/bgm.mp3 があればそれを再生。無ければ Web Audio でトロピカルなループを合成。
  const bgmFile = document.getElementById("bgmFile");
  let fileOk = false;
  bgmFile.addEventListener("canplaythrough", () => { fileOk = true; }, { once: true });
  bgmFile.addEventListener("error", () => { fileOk = false; }, { once: true });
  bgmFile.volume = 0.5;

  const toggle = document.getElementById("bgmToggle");
  let ctx, master, timer, playing = false;

  const bgm = {
    play() {
      if (playing) return;
      playing = true;
      if (fileOk) bgmFile.play().catch(() => {});
      else startSynth();
      toggle.setAttribute("aria-pressed", "true");
      toggle.textContent = "BGM: ON";
    },
    stop() {
      playing = false;
      bgmFile.pause();
      stopSynth();
      toggle.setAttribute("aria-pressed", "false");
      toggle.textContent = "BGM: OFF";
    },
  };
  toggle.addEventListener("click", () => (playing ? bgm.stop() : bgm.play()));

  function ensureCtx() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0.22;
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
  }

  // スチールパン風の音
  function pan(freq, t, dur = 0.6, vol = 0.5) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    g.connect(master);
    [[1, 1], [2, 0.35], [3.01, 0.12]].forEach(([m, a]) => {
      const o = ctx.createOscillator();
      const og = ctx.createGain();
      o.type = "sine";
      o.frequency.value = freq * m;
      og.gain.value = a;
      o.connect(og).connect(g);
      o.start(t); o.stop(t + dur + 0.05);
    });
  }
  function bass(freq, t, dur = 0.3) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "triangle"; o.frequency.value = freq;
    g.gain.setValueAtTime(0.6, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(master);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function shaker(t, vol = 0.12) {
    const len = 0.05, buf = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = "highpass"; f.frequency.value = 6000; g.gain.value = vol;
    s.buffer = buf; s.connect(f).connect(g).connect(master); s.start(t);
  }

  const N = (n) => 440 * Math.pow(2, (n - 69) / 12);
  // C - Am - F - G のゆったりしたトロピカル進行
  const chords = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]];
  const roots = [48, 45, 41, 43];
  const melody = [
    [76, 74, 72, null, 72, 74, 76, 79],
    [76, null, 72, 69, 72, null, 74, 72],
    [69, 72, 74, null, 72, 69, 67, null],
    [71, 74, 79, 77, 74, null, 71, null],
  ];
  const step = 60 / 104 / 2; // 8分音符
  let nextTime = 0, idx = 0;

  function schedule() {
    while (nextTime < ctx.currentTime + 0.3) {
      const bar = Math.floor(idx / 8) % 4, s = idx % 8;
      const t = nextTime;
      if (s === 0 || s === 3 || s === 6) bass(N(roots[bar]), t, s === 0 ? 0.5 : 0.25);
      if (s === 2 || s === 5) chords[bar].forEach((n) => pan(N(n), t, 0.35, 0.18));
      const m = melody[bar][s];
      if (m && Math.floor(idx / 32) % 2 === 1) pan(N(m), t, 0.8, 0.45);
      else if (m && s % 2 === 0) pan(N(m), t, 0.8, 0.35);
      shaker(t, s % 2 ? 0.06 : 0.12);
      nextTime += step; idx++;
    }
  }
  function startSynth() {
    ensureCtx();
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(0.22, ctx.currentTime);
    nextTime = ctx.currentTime + 0.05; idx = 0;
    timer = setInterval(schedule, 80);
  }
  function stopSynth() {
    clearInterval(timer);
    if (ctx) master.gain.setTargetAtTime(0, ctx.currentTime, 0.1);
  }

  // 正解表示のキラキラ音
  function chime() {
    if (!playing) return;
    if (fileOk) { ensureCtx(); master.gain.value = 0.22; }
    [72, 76, 79, 84].forEach((n, i) => pan(N(n), ctx.currentTime + i * 0.08, 1.2, 0.5));
  }

  function safeGet(k) { try { return localStorage.getItem(k); } catch { return null; } }
  function safeSet(k, v) { try { localStorage.setItem(k, v); } catch {} }
})();
