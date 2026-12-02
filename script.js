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
  modal.addEventListener("close", () => bgm.stop());
  $(".close").addEventListener("click", () => modal.close());
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });

  // ---------- BGM ----------
  // 謎を開いている間だけ再生。audio/bgm.mp3 があればそれを再生。無ければ Web Audio で「キエフの大門」の主題を合成。
  const bgmFile = document.getElementById("bgmFile");
  let fileOk = false;
  bgmFile.addEventListener("canplaythrough", () => { fileOk = true; }, { once: true });
  bgmFile.addEventListener("error", () => { fileOk = false; }, { once: true });
  bgmFile.volume = 0.5;

  let ctx, master, timer, playing = false;

  const bgm = {
    play() {
      if (playing) return;
      playing = true;
      if (fileOk) bgmFile.play().catch(() => {});
      else startSynth();
    },
    stop() {
      playing = false;
      bgmFile.pause();
      stopSynth();
    },
  };

  function ensureCtx() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain();
      master.gain.value = 0.22;
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
  }

  // 正解時の効果音用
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
  // ---- 「展覧会の絵」より「キエフの大門」冒頭主題（ムソルグスキー／パブリックドメイン）----
  const N = (n) => 440 * Math.pow(2, (n - 69) / 12);
  let reverb;
  function getReverb() {
    if (reverb) return reverb;
    const len = ctx.sampleRate * 2.8, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.5);
    }
    reverb = ctx.createConvolver();
    reverb.buffer = ir;
    const wet = ctx.createGain();
    wet.gain.value = 0.35;
    reverb.connect(wet).connect(master);
    return reverb;
  }
  // 金管・オルガン風の和音の音
  function brass(freq, t, dur, vol) {
    const g = ctx.createGain(), f = ctx.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.setValueAtTime(500, t);
    f.frequency.linearRampToValueAtTime(2200, t + 0.12);
    f.frequency.linearRampToValueAtTime(1400, t + dur);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.07);
    g.gain.setValueAtTime(vol * 0.85, t + dur - 0.05);
    g.gain.linearRampToValueAtTime(0, t + dur + 0.2);
    f.connect(g);
    g.connect(master);
    g.connect(getReverb());
    [-6, 6].forEach((cents) => {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = freq;
      o.detune.value = cents;
      o.connect(f);
      o.start(t); o.stop(t + dur + 0.25);
    });
  }
  // 鐘の音
  function bell(freq, t, vol = 0.25) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 3);
    g.connect(master);
    g.connect(getReverb());
    [[1, 1], [2.76, 0.4], [5.4, 0.2], [0.5, 0.5]].forEach(([m, a]) => {
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.frequency.value = freq * m;
      og.gain.value = a;
      o.connect(og).connect(g);
      o.start(t); o.stop(t + 3);
    });
  }

  // 和音（中音域）と低音
  const CH = {
    Eb: [[55, 58, 63], 39], Ab: [[56, 60, 63], 44], Bb: [[53, 58, 62], 34],
    Fm: [[53, 56, 60], 41], Cm: [[55, 60, 63], 36],
  };
  // [旋律, 和音, 長さ(2分音符の数)]
  const SCORE = [
    [70, "Eb", 1], [72, "Ab", 1], [77, "Bb", 1], [74, "Bb", 1],
    [75, "Ab", 1], [72, "Fm", 1], [74, "Bb", 1], [70, "Eb", 1],
    [75, "Eb", 1], [77, "Bb", 1], [82, "Eb", 1], [79, "Cm", 1],
    [80, "Ab", 1], [77, "Bb", 1], [79, "Cm", 1], [75, "Eb", 2],
  ];
  const HALF = 0.95; // 2分音符の長さ（秒）
  let nextTime = 0, idx = 0;

  function schedule() {
    while (nextTime < ctx.currentTime + 0.4) {
      const [mel, ch, len] = SCORE[idx % SCORE.length];
      const [chord, root] = CH[ch];
      const t = nextTime, dur = HALF * len - 0.04;
      brass(N(mel), t, dur, 0.16);
      brass(N(mel - 12), t, dur, 0.08);
      chord.forEach((n) => brass(N(n), t, dur, 0.07));
      brass(N(root), t, dur, 0.12);
      brass(N(root + 12), t, dur, 0.06);
      if (idx % 8 === 0) bell(N(mel), t);
      nextTime += HALF * len;
      idx++;
    }
  }
  function startSynth() {
    ensureCtx();
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(0.22, ctx.currentTime);
    nextTime = ctx.currentTime + 0.05; idx = 0;
    timer = setInterval(schedule, 100);
  }
  function stopSynth() {
    clearInterval(timer);
    if (ctx) master.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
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
