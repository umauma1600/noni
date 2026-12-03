// ================================================================
//  契約書の謎：「ヤエヤマアオキ」から線を取り上げて「ノニ」にする
//  （「今日からお前は」(caen.games) のオマージュ）
// ================================================================
const Contract = (() => {
  // 1文字 = 100×100 の枠。keep: true の線だけが最後に残る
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
  // 文字の配置（左上の座標）
  const LAYOUT = [
    ["ヤ", 10, 14], ["エ", 118, 14], ["ヤ", 226, 14], ["マ", 334, 14],
    ["ア", 50, 140], ["オ", 158, 140], ["キ", 266, 140],
  ];
  // 最後に「ノニ」として並べる位置 [文字の配置の番号, x, y, 拡大率]
  const FINAL = { 5: [117, 40, 1.5], 6: [214, 70, 1.5] };

  let root, svg, groups = [], timers = [], onReveal = () => {};

  function el(tag, attrs = {}) {
    const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }

  function build() {
    root.innerHTML = `
      <div class="paper">
        <h3 class="c-title">契約書</h3>
        <ol class="c-terms">
          <li>一、長すぎる名はお預かりします。</li>
          <li>一、余った線は返しません。</li>
          <li>一、残った線を新しい名とします。</li>
        </ol>
        <p class="c-label">氏名</p>
        <div class="c-field"></div>
        <p class="c-verdict" hidden>今日からお前は <b>ノニ</b> だ。</p>
        <p class="c-foot">上記のとおり契約する</p>
      </div>
      <div class="c-actions">
        <button class="btn c-sign" type="button">契約する</button>
        <button class="btn c-again" type="button" hidden>もう一回</button>
      </div>`;
    svg = el("svg", { viewBox: "0 0 460 260", class: "c-svg", "aria-label": "ヤエヤマアオキ" });
    const defs = el("defs");
    const f = el("filter", { id: "ink", filterUnits: "userSpaceOnUse", x: "-60", y: "-60", width: "600", height: "420" });
    f.append(
      el("feTurbulence", { type: "fractalNoise", baseFrequency: "0.05", numOctaves: "2", seed: "3" }),
      el("feDisplacementMap", { in: "SourceGraphic", scale: "3" })
    );
    defs.append(f);
    svg.append(defs);
    groups = LAYOUT.map(([ch, x, y]) => {
      const g = el("g", { class: "c-char" });
      g.style.transform = `translate(${x}px, ${y}px)`;
      GLYPHS[ch].forEach((s) => {
        const p = el("path", { d: s.d, class: s.keep ? "c-stroke keep" : "c-stroke", filter: "url(#ink)" });
        g.append(p);
      });
      svg.append(g);
      return g;
    });
    root.querySelector(".c-field").append(svg);
    root.querySelector(".c-sign").addEventListener("click", sign);
    root.querySelector(".c-again").addEventListener("click", () => start());
  }

  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function clear() { timers.forEach(clearTimeout); timers = []; }

  // 手書きで書いていく
  function start() {
    clear();
    root.querySelector(".c-sign").hidden = false;
    root.querySelector(".c-sign").disabled = true;
    root.querySelector(".c-again").hidden = true;
    root.querySelector(".c-verdict").hidden = true;
    root.classList.remove("done");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let delay = 200;
    LAYOUT.forEach(([, x, y], i) => {
      const g = groups[i];
      g.style.transition = "none";
      g.style.transform = `translate(${x}px, ${y}px)`;
      g.querySelectorAll("path").forEach((p) => {
        p.getAnimations().forEach((a) => a.cancel());
        p.classList.remove("final");
        const len = p.getTotalLength();
        p.style.strokeDasharray = len;
        p.style.strokeDashoffset = reduce ? 0 : len;
        if (!reduce) {
          p.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }],
            { duration: 260, delay, easing: "ease-in-out", fill: "forwards" });
          delay += 230;
        }
      });
      delay += 120;
    });
    later(() => { root.querySelector(".c-sign").disabled = false; }, reduce ? 0 : delay);
  }

  // 契約：余った線を剥がして、残りで「ノニ」を作る
  function sign() {
    clear();
    root.querySelector(".c-sign").hidden = true;
    const gone = [...svg.querySelectorAll(".c-stroke:not(.keep)")];
    gone.forEach((p, i) => {
      const dx = (Math.random() - 0.5) * 120, rot = (Math.random() - 0.5) * 70;
      p.animate([
        { transform: "translate(0,0) rotate(0)", opacity: 1 },
        { transform: `translate(${dx * 0.3}px, -14px) rotate(${rot * 0.3}deg)`, opacity: 1, offset: 0.3 },
        { transform: `translate(${dx}px, -160px) rotate(${rot}deg)`, opacity: 0 },
      ], { duration: 700, delay: i * 110, easing: "cubic-bezier(.4,0,.6,1)", fill: "forwards" });
    });
    const moveAt = gone.length * 110 + 800;
    later(() => {
      Object.entries(FINAL).forEach(([i, [x, y, s]]) => {
        const g = groups[i];
        g.style.transition = "transform 1.2s cubic-bezier(.45,0,.25,1)";
        g.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
        g.querySelectorAll(".keep").forEach((p) => p.classList.add("final"));
      });
    }, moveAt);
    later(() => {
      root.classList.add("done");
      root.querySelector(".c-verdict").hidden = false;
      root.querySelector(".c-again").hidden = false;
      onReveal();
    }, moveAt + 1300);
  }

  // 一覧用：契約後の「ノニ」だけを描いた静止画
  function finalSVG() {
    const parts = Object.entries(FINAL).map(([i, [x, y, s]]) => {
      const [ch] = LAYOUT[i];
      const paths = GLYPHS[ch].filter((g) => g.keep).map((g) => `<path d="${g.d}"/>`).join("");
      return `<g transform="translate(${x} ${y}) scale(${s})">${paths}</g>`;
    }).join("");
    return `<svg viewBox="-40 -20 540 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="-40" y="-20" width="540" height="300" fill="#efe6cf"/>
      <g fill="none" stroke="#b3301e" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${parts}</g>
    </svg>`;
  }

  return {
    finalSVG,
    mount(container, cb) {
      if (root !== container) { root = container; build(); }
      onReveal = cb || (() => {});
      start();
    },
    stop: clear,
  };
})();
