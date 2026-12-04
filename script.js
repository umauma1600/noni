(() => {
  const grid = document.getElementById("grid");
  const modal = document.getElementById("modal");
  const $ = (sel) => modal.querySelector(sel);
  // audio/bgm.mp3 で最後の大きな和音が鳴る時刻（秒）。ズームアウトはここで全体が見えきる
  const BGM_CLIMAX = 20;
  // 開いてからズームアウトを始めるまで、静止画のまま焦らす時間（秒）
  const ZOOM_HOLD = 5;
  // ジングルのタイミング（秒）。ズームアウトもこれに合わせて動く
  const JINGLE_START = 0.05, JINGLE_ROLL = 1.0, JINGLE_DURS = [0.9, 0.9, 1.1, 1.4];
  const JINGLE_HITS = JINGLE_DURS.reduce((a, d) => [...a, a[a.length - 1] + d], [JINGLE_START + JINGLE_ROLL]);
  // 使用済みの謎（ブラウザに保存）
  // 謎ごとの目印（画像のパス、契約書は "contract"）で覚えるので、並べ替えても記録はずれない
  const keyOf = (p) => (p.type === "contract" ? "contract" : p.image);
  const used = new Set(JSON.parse(safeGet("noni-used-v2") || "null") ?? migrateUsed());
  // 以前は並び順の番号で覚えていたので、そのときの並びで目印に置き換える
  function migrateUsed() {
    const OLD = ["images/q1.png", "contract", "images/q3.png", "images/q4.png", "images/q5.png",
      "images/q6.png", "images/q7.png", "images/q8.png", "images/q9.png"];
    return JSON.parse(safeGet("noni-used") || "[]").map((i) => OLD[i]).filter(Boolean);
  }

  // ---------- 一覧（ズーム画像）を並べる ----------
  // URL の末尾が #botsu のときは没問（botsu: true の謎）だけを並べる
  // 使用済みの記録は PUZZLES 全体の並び順（i）で持つので、本編と没問を行き来してもずれない
  const lead = document.querySelector(".lead");
  const footLink = document.querySelector(".foot-link");
  const items = new Map(); // PUZZLES の番号 → 一覧の li
  const numbers = new Map(); // PUZZLES の番号 → 表示上の番号（No.◯）
  function render() {
    const botsu = location.hash === "#botsu";
    document.body.classList.toggle("botsu", botsu);
    lead.textContent = botsu ? "没問です。画像をクリックすると謎が出ます。" : "画像をクリックすると謎が出ます。";
    footLink.textContent = botsu ? "← 本編に戻る" : "没問";
    footLink.href = botsu ? "#" : "#botsu";
    grid.innerHTML = "";
    items.clear();
    numbers.clear();
    let n = 0;
    PUZZLES.forEach((p, i) => {
      if (!!p.botsu !== botsu) return;
      n += 1;
      numbers.set(i, n);
      grid.appendChild(buildItem(p, i, n));
    });
  }
  function buildItem(p, i, n) {
    const li = document.createElement("li");
    li.className = "item";
    const isContract = p.type === "contract";
    // 契約書の謎は、動画のスタート画面と完成画面をそのまま SVG で描く
    const visual = isContract
      ? `<span class="pre">${Contract.svg("start")}</span><span class="post">${Contract.svg("final")}</span>`
      : `<span class="clipbox"><img src="${p.image}" alt="" loading="lazy" draggable="false"></span>`;
    li.innerHTML = `
      <span class="badge">No.${n}</span>
      <button class="tile" type="button" aria-label="謎 ${n} を開く">
        ${visual}
      </button>
      <label class="used-check"><input type="checkbox" id="used-${i}"> 使用済み</label>`;
    if (!isContract) {
      const img = li.querySelector("img");
      img.style.setProperty("--zoom", p.zoom ?? 3);
      img.style.transformOrigin = p.focus ?? "50% 50%";
      // clip 指定の問題は、サムネの枠そのものを縦長にして左右の白い余白をなくす
      if (p.clip) {
        const tile = li.querySelector(".tile");
        tile.classList.add("narrow");
        tile.style.setProperty("--keep", 1 - (2 * p.clip) / 100);
      }
    }
    li.querySelector(".tile").addEventListener("click", () => openPuzzle(i));
    li.querySelector("input").addEventListener("change", (e) => setUsed(i, e.target.checked));
    items.set(i, li);
    li.classList.toggle("used", used.has(keyOf(p)));
    li.querySelector("input").checked = used.has(keyOf(p));
    return li;
  }
  render();
  window.addEventListener("hashchange", () => { if (modal.open) modal.close(); render(); window.scrollTo(0, 0); });

  // 使用済みにすると、グレーアウトしてズームアウト後の全体を表示する
  function setUsed(i, on) {
    const k = keyOf(PUZZLES[i]);
    on ? used.add(k) : used.delete(k);
    safeSet("noni-used-v2", JSON.stringify([...used]));
    const li = items.get(i);
    if (!li) return;
    li.classList.toggle("used", on);
    li.querySelector("input").checked = on;
  }

  // ---------- 謎を開く ----------
  let current = -1;
  function openPuzzle(i) {
    const p = PUZZLES[i];
    current = i;
    $(".modal-no").textContent = `${p.botsu ? "没問 " : ""}No.${numbers.get(i) ?? i + 1}`;
    $(".modal-title").textContent = p.title ?? "";
    const isContract = p.type === "contract";
    $(".modal-img").hidden = isContract;
    $(".contract").hidden = !isContract;
    const img = $(".modal-img img");
    if (!isContract) {
      img.src = p.image;
      img.alt = p.title ?? "";
      img.style.transformOrigin = p.focus ?? "50% 50%";
      startZoomOut(img, p.zoom ?? 3, p.clip ?? 0);
    }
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
    if (isContract) {
      // 契約書は動画として自動で進み、「ノニ」が完成したら使用済みにする
      Contract.play($(".contract"), { hold: ZOOM_HOLD, onReveal: () => setUsed(i, true) });
    }
  }

  // ---------- 珍百景風ズームアウト ----------
  // ジングルの最後の「ジャーーン」に向けて、ゆっくりなめらかに全体へ引いていく
  let zoomTimers = [];
  function startZoomOut(img, zoom, clip = 0) {
    stopZoomOut();
    const frame = img.parentElement.parentElement; // .frame（謎画面の枠）
    const setFrame = (c) => { frame.style.left = frame.style.right = `${c}%`; };
    img.style.transition = frame.style.transition = "none";
    img.style.transform = `scale(${zoom})`;
    setFrame(clip); // 縦長の問題は枠そのものを細くして始める（左右に余白を出さない）
    void img.offsetWidth;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || zoom <= 1) { img.style.transform = "scale(1)"; setFrame(0); return; }
    // 最後の大きな和音の時刻（mp3 のときはその山場、合成ジングルのときは最後の和音）
    const end = fileOk ? BGM_CLIMAX : JINGLE_HITS[JINGLE_HITS.length - 1];
    // 一覧と同じ拡大状態のまま少し止めて焦らしてから動き出す
    const begin = fileOk ? ZOOM_HOLD : Math.min(ZOOM_HOLD, end / 2);
    zoomTimers.push(setTimeout(() => {
      const ease = `${end - begin}s cubic-bezier(.45, 0, .25, 1)`;
      img.style.transition = `transform ${ease}`;
      img.style.transform = "scale(1)";
      // 縦長の窓も、ズームアウトと一緒に画面いっぱいまで広げる
      frame.style.transition = `left ${ease}, right ${ease}`;
      setFrame(0);
    }, begin * 1000));
    // 全体が見えきったら自動で使用済みにする
    const idx = current;
    zoomTimers.push(setTimeout(() => setUsed(idx, true), end * 1000));
  }
  function stopZoomOut() { zoomTimers.forEach(clearTimeout); zoomTimers = []; }

  $(".hint-btn").addEventListener("click", () => { $(".hint-box").hidden = false; });
  $(".ans-btn").addEventListener("click", () => {
    $(".ans-box").hidden = false;
    $(".ans-box").scrollIntoView({ behavior: "smooth", block: "nearest" });
    chime();
  });
  modal.addEventListener("close", () => { bgm.stop(); stopZoomOut(); Contract.stop(); });
  $(".close").addEventListener("click", () => modal.close());
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });

  // ---------- BGM ----------
  // 謎を開いている間だけ再生。audio/bgm.mp3 があればそれを再生。無ければ Web Audio で「キエフの大門」終結部風のジングルを1回鳴らす（どちらもループしない）。
  const bgmFile = document.getElementById("bgmFile");
  // ファイルが読めなかったときだけ合成ジングルに切り替える
  let fileOk = !!bgmFile.getAttribute("src");
  bgmFile.addEventListener("error", () => { fileOk = false; }, { once: true });
  bgmFile.volume = 0.8;

  let ctx, master, playing = false;

  const bgm = {
    play() {
      if (playing) return;
      playing = true;
      if (fileOk) {
        bgmFile.currentTime = 0;
        bgmFile.play().catch(() => { fileOk = false; if (playing) startSynth(); });
      } else startSynth();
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

  // ティンパニ
  function timp(freq, t, vol = 0.6, dur = 1.2) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(freq * 1.5, t);
    o.frequency.exponentialRampToValueAtTime(freq, t + 0.05);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(master); g.connect(getReverb());
    o.start(t); o.stop(t + dur);
  }
  function roll(freq, t, len, from = 0.1, to = 0.5) {
    const n = Math.floor(len / 0.06);
    for (let i = 0; i < n; i++) timp(freq, t + i * 0.06, from + (to - from) * (i / n), 0.3);
  }
  // シンバル
  function cymbal(t, vol = 0.35, dur = 3.5) {
    const len = ctx.sampleRate * dur, buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = "highpass"; f.frequency.value = 5000;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.buffer = buf; s.connect(f).connect(g); g.connect(master); g.connect(getReverb());
    s.start(t);
  }
  // オーケストラ全体の和音（低音から高音まで重ねる）
  function tutti(notes, bassNote, t, dur, vol = 1) {
    notes.forEach((n) => { brass(N(n), t, dur, 0.06 * vol); brass(N(n + 12), t, dur, 0.04 * vol); });
    brass(N(bassNote), t, dur, 0.13 * vol);
    brass(N(bassNote - 12), t, dur, 0.08 * vol);
  }

  // ---- 「キエフの大門」終結部の大げさな締め（1回だけ鳴らすジングル）----
  function playJingle() {
    let t = ctx.currentTime + JINGLE_START;
    // 低音のティンパニ・ロールで盛り上げる
    roll(N(34), t, JINGLE_ROLL, 0.08, 0.55);
    t += JINGLE_ROLL;
    // [和音の構成音, 低音, 長さ(秒), シンバル]
    const seq = [
      [[63, 67, 70, 75, 82], 39, JINGLE_DURS[0], true],   // E♭
      [[63, 68, 72, 75, 84], 44, JINGLE_DURS[1], false],  // A♭
      [[63, 67, 70, 75, 82], 34, JINGLE_DURS[2], true],   // E♭/B♭
      [[62, 65, 68, 74, 86], 34, JINGLE_DURS[3], false],  // B♭7
    ];
    seq.forEach(([notes, bassNote, dur, crash]) => {
      tutti(notes, bassNote, t, dur - 0.05);
      timp(N(bassNote % 12 + 36), t, 0.7);
      if (crash) cymbal(t, 0.2, 1.5);
      t += dur;
    });
    roll(N(34), t - 1.2, 1.15, 0.2, 0.6); // B♭7 の間にロールで溜める
    // 最後の E♭ を長くのばして、シンバル・鐘・ティンパニで締め
    tutti([63, 67, 70, 75, 79, 87], 39, t, 3.6, 1.2);
    cymbal(t, 0.4, 4);
    bell(N(75), t, 0.3);
    bell(N(63), t + 0.02, 0.25);
    timp(N(39), t, 0.9, 2);
    roll(N(39), t + 0.4, 2.6, 0.35, 0.05);
  }
  function startSynth() {
    ensureCtx();
    // 再生ごとに出力系統を作り直し、前回の残り音と重ならないようにする
    master = ctx.createGain();
    master.gain.value = 0.22;
    master.connect(ctx.destination);
    reverb = null;
    playJingle();
  }
  function stopSynth() {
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
