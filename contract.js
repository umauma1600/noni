// ================================================================
//  契約書の謎：「ヤエヤマアオキ」から線を取り上げて「ノニ」にする
//  （「今日からお前は」(caen.games) のオマージュ）
//
//  画面全体を 1280×720（16:9）の SVG 1枚で描き、動画のように自動で進める。
//   0秒〜        氏名欄「ヤエヤマアオキ」をアップで静止（一覧のサムネと同じ）
//   hold秒〜      ゆっくり契約書全体へズームアウト
//   その後        大きなマウスカーソルが「契約する」を押す
//   → 余った線が剥がれ、残った線が「ノニ」になる（BGM の山場あたり）
// ================================================================
const Contract = (() => {
  // ---- 文字の形（1文字 = 100×100 の枠）。keep: true の線だけが最後に残る ----
  const GLYPHS = {
    ヤ: [
      { d: "M14 42 L78 30 Q88 29 80 44 L68 58" },
      { d: "M38 14 L56 90" },
    ],
    エ: [
      { d: "M24 26 L76 24" },
      { d: "M50 25 L50 80" },
      { d: "M14 81 L86 79" },
    ],
    マ: [
      { d: "M18 26 L80 24 Q88 24 80 36 L50 68" },
      { d: "M40 50 L70 84" },
    ],
    ア: [
      { d: "M18 22 L80 20 Q88 20 80 32 L66 48" },
      { d: "M50 34 Q52 68 24 90" },
    ],
    オ: [
      { d: "M14 36 L86 32" },
      { d: "M58 10 L58 88 Q58 94 48 86" },
      { d: "M54 42 Q42 68 14 86", keep: true }, // ノ
    ],
    キ: [
      { d: "M22 32 L78 26", keep: true }, // ニの1画目
      { d: "M14 58 L86 52", keep: true }, // ニの2画目
      { d: "M44 8 L58 94" },
    ],
  };
  // 氏名欄の中での文字の配置（左上の座標。氏名欄は 460×260）
  const LAYOUT = [
    ["ヤ", 10, 14], ["エ", 118, 14], ["ヤ", 226, 14], ["マ", 334, 14],
    ["ア", 50, 140], ["オ", 158, 140], ["キ", 266, 140],
  ];
  // 最後に「ノニ」として並べる位置 [文字の配置の番号]: [x, y, 拡大率]
  const FINAL = { 5: [117, 40, 1.5], 6: [214, 70, 1.5] };

  // ---- 画面のレイアウト（1280×720）----
  const W = 1280, H = 720;
  const NAME = { x: 420, y: 262, s: 440 / 460 };     // 氏名欄（460×260）を置く位置と縮尺
  const START = { x: 404, y: 252, w: 472 };          // スタート時に映す範囲（16:9）
  const ZOOM = W / START.w;
  const BUTTON = { x: 950, y: 500, w: 270, h: 96 };  // 「契約する」ボタン（契約書の右側に大きく）

  // ---- 進行のタイミング（秒）----
  const T = {
    hold: 2.5,      // 氏名欄のアップで静止する秒数（他の問題より短め）
    zoomEnd: 7,     // ここで契約書全体が見えきる
    cursorIn: 7.6,  // カーソル登場
    click: 11,      // クリック（→ 約8秒かけて「ノニ」完成）
  };
  const PEEL = { gap: 0.3, dur: 1.4 }; // 線を1本ずつ剥がす間隔と、1本が飛んでいく時間（秒）
  const MOVE = 2;                      // 残った線が「ノニ」に寄る時間（秒）

  const camStart = `translate(${-START.x * ZOOM}px, ${-START.y * ZOOM}px) scale(${ZOOM})`;
  let uid = 0;

  // state: "start"（スタート画面）/ "final"（「ノニ」完成後）/ "live"（動画用）
  function svg(state) {
    const id = `c${++uid}`;
    const final = state === "final";
    const chars = LAYOUT.map(([ch, x, y], i) => {
      const f = FINAL[i];
      const tf = final && f ? `translate(${f[0]}px, ${f[1]}px) scale(${f[2]})` : `translate(${x}px, ${y}px)`;
      const paths = GLYPHS[ch]
        .filter((g) => !final || g.keep)
        .map((g) => `<path d="${g.d}" class="c-stroke${g.keep ? " keep" : ""}${final ? " final" : ""}"/>`)
        .join("");
      return `<g class="c-char" style="transform:${tf}">${paths}</g>`;
    }).join("");
    const terms = ["一、長すぎる名はお預かりします。", "一、余った線は返しません。", "一、残った線を新しい名とします。"]
      .map((t, i) => `<text x="472" y="${132 + i * 30}" class="c-term">${t}</text>`).join("");
    return `
<svg class="c-svg" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${final ? "ノニ" : "ヤエヤマアオキ"}">
  <defs>
    <filter id="${id}-ink" filterUnits="userSpaceOnUse" x="-120" y="-260" width="720" height="660">
      <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="3"/>
      <feDisplacementMap in="SourceGraphic" scale="3"/>
    </filter>
    <radialGradient id="${id}-paper" cx="35%" cy="25%" r="90%">
      <stop offset="0" stop-color="#f6efdc"/><stop offset="0.6" stop-color="#efe6cf"/><stop offset="1" stop-color="#e2d5b5"/>
    </radialGradient>
  </defs>
  <g class="c-cam" style="transform-origin:0 0;${state === "final" ? "" : `transform:${camStart}`}">
    <rect width="${W}" height="${H}" fill="#2a2d35"/>
    <rect x="390" y="24" width="500" height="616" fill="url(#${id}-paper)"/>
    <rect x="400" y="34" width="480" height="596" fill="none" stroke="#a08a64" stroke-width="1"/>
    <text x="640" y="92" class="c-title">契約書</text>
    <line x1="610" y1="106" x2="670" y2="106" stroke="#c8673f" stroke-width="2"/>
    ${terms}
    <text x="420" y="252" class="c-small">氏　名</text>
    <rect x="${NAME.x}" y="257" width="440" height="270" fill="#ffffff2e" stroke="#a08a64" stroke-width="1"/>
    <g transform="translate(${NAME.x} ${NAME.y}) scale(${NAME.s})" filter="url(#${id}-ink)">${chars}</g>
    <text x="640" y="580" class="c-verdict"${final ? "" : ' opacity="0"'}>今日からお前は <tspan class="c-noni">ノニ</tspan> だ。</text>
    <text x="420" y="616" class="c-small">上記のとおり契約する</text>
    <rect class="c-btn-glow" x="${BUTTON.x - 10}" y="${BUTTON.y - 10}" width="${BUTTON.w + 20}" height="${BUTTON.h + 20}" rx="18" fill="none" stroke="#ffd34d" stroke-width="6" opacity="0"/>
    <g class="c-btn">
      <rect x="${BUTTON.x + 4}" y="${BUTTON.y + 8}" width="${BUTTON.w}" height="${BUTTON.h}" rx="12" fill="#00000055"/>
      <rect class="c-btn-face" x="${BUTTON.x}" y="${BUTTON.y}" width="${BUTTON.w}" height="${BUTTON.h}" rx="12" fill="#c0392b" stroke="#fff" stroke-width="4"/>
      <text x="${BUTTON.x + BUTTON.w / 2}" y="${BUTTON.y + BUTTON.h / 2 + 14}" class="c-btn-label">契約する</text>
    </g>
    <g class="c-ripple" opacity="0">
      <circle cx="0" cy="0" r="40" fill="none" stroke="#ffd34d" stroke-width="8"/>
      <circle cx="0" cy="0" r="40" fill="none" stroke="#ffd34d" stroke-width="5"/>
    </g>
    <g class="c-cursor" style="transform:translate(1400px, 820px)" opacity="0">
      <g class="c-cursor-body">
        <path d="M0 0 L0 34 L9 26 L15 40 L21 37 L15 24 L27 24 Z" transform="scale(3.2)" fill="#fff" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/>
      </g>
    </g>
  </g>
</svg>`;
  }

  let root, timers = [];
  function later(fn, sec) { timers.push(setTimeout(fn, sec * 1000)); }
  function stop() {
    timers.forEach(clearTimeout);
    timers = [];
    root?.querySelectorAll("*").forEach((el) => el.getAnimations?.().forEach((a) => a.cancel()));
  }

  // 動画として再生する。opts: { onReveal: 完成時に呼ぶ }
  function play(container, opts = {}) {
    stop();
    root = container;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      root.innerHTML = svg("final");
      opts.onReveal?.();
      return;
    }
    root.innerHTML = svg("live");
    const q = (s) => root.querySelector(s);
    const cam = q(".c-cam"), cursor = q(".c-cursor");
    const hold = T.hold;

    // 1. 静止 → ゆっくり全体へズームアウト
    later(() => {
      cam.style.transition = `transform ${T.zoomEnd - hold}s cubic-bezier(.45, 0, .25, 1)`;
      cam.style.transform = "none";
    }, hold);

    // 2. 大きなマウスカーソルがボタンへ
    later(() => {
      cursor.setAttribute("opacity", "1");
      // ボタンの上で少し止まってからクリックする
      cursor.style.transition = `transform ${T.click - T.cursorIn - 0.9}s cubic-bezier(.3, 0, .2, 1)`;
      cursor.style.transform = `translate(${BUTTON.x + BUTTON.w * 0.62}px, ${BUTTON.y + BUTTON.h * 0.55}px)`;
    }, T.cursorIn);

    // 3. クリック（カーソルを押し込み、ボタンを沈ませ、黄色い波紋を広げる）
    const cx = BUTTON.x + BUTTON.w * 0.62, cy = BUTTON.y + BUTTON.h * 0.55;
    // カーソルが来る間、ボタンのまわりを光らせて「ここを押す」と分かるようにする
    later(() => {
      const glow = q(".c-btn-glow");
      glow.setAttribute("opacity", "1");
      glow.animate([{ opacity: 0.15 }, { opacity: 1 }, { opacity: 0.15 }],
        { duration: 900, iterations: Math.round((T.click - T.zoomEnd) / 0.9), easing: "ease-in-out", fill: "forwards" });
    }, T.zoomEnd);
    later(() => {
      q(".c-cursor-body").animate(
        [{ transform: "scale(1)" }, { transform: "scale(.7)", offset: 0.35 }, { transform: "scale(1.08)", offset: 0.7 }, { transform: "scale(1)" }],
        { duration: 500, easing: "ease-out" });
      const btn = q(".c-btn"), rect = q(".c-btn-face");
      btn.animate([{ transform: "scale(1)" }, { transform: "scale(.9)", offset: 0.3 }, { transform: "scale(1)" }],
        { duration: 500, easing: "ease-out" });
      rect.setAttribute("fill", "#7f1d14");
      setTimeout(() => rect.setAttribute("fill", "#c0392b"), 600);
      q(".c-btn-glow").animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, fill: "forwards" });
      const ripple = q(".c-ripple");
      ripple.setAttribute("opacity", "1");
      ripple.querySelectorAll("circle").forEach((c, k) => {
        c.animate([
          { transform: `translate(${cx}px, ${cy}px) scale(.2)`, opacity: 1 },
          { transform: `translate(${cx}px, ${cy}px) scale(${k ? 3.2 : 2.2})`, opacity: 0 },
        ], { duration: 700, delay: k * 120, easing: "cubic-bezier(.2,.7,.3,1)", fill: "forwards" });
      });
      // カーソルは少し後に消える
      cursor.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, delay: 1000, fill: "forwards" });
    }, T.click);

    // 4. 余った線を剥がす
    const gone = [...root.querySelectorAll(".c-stroke:not(.keep)")];
    later(() => {
      gone.forEach((p, i) => {
        const dx = (Math.random() - 0.5) * 120, rot = (Math.random() - 0.5) * 70;
        p.animate([
          { transform: "translate(0,0) rotate(0)", opacity: 1 },
          { transform: `translate(${dx * 0.3}px, -14px) rotate(${rot * 0.3}deg)`, opacity: 1, offset: 0.3 },
          { transform: `translate(${dx}px, -160px) rotate(${rot}deg)`, opacity: 0 },
        ], { duration: PEEL.dur * 1000, delay: i * PEEL.gap * 1000, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards" });
      });
    }, T.click + 0.6);

    // 5. 残った線を寄せて「ノニ」に
    const moveAt = T.click + 0.6 + (gone.length - 1) * PEEL.gap + PEEL.dur + 0.3;
    later(() => {
      const groups = root.querySelectorAll(".c-char");
      Object.entries(FINAL).forEach(([i, [x, y, s]]) => {
        const g = groups[i];
        g.style.transition = `transform ${MOVE}s cubic-bezier(.45,0,.25,1)`;
        g.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
        g.querySelectorAll(".keep").forEach((p) => p.classList.add("final"));
      });
    }, moveAt);

    // 6. 「今日からお前は ノニ だ。」
    later(() => {
      q(".c-verdict").animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }],
        { duration: 600, easing: "ease-out", fill: "forwards" });
      opts.onReveal?.();
    }, moveAt + MOVE + 0.1);
  }

  return { svg, play, stop };
})();
