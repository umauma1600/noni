// ================================================================
//  謎データ  ― ここを書き換えるだけで中身を差し替えられます
// ----------------------------------------------------------------
//  image    : 謎画像のパス（images/ フォルダに置く）
//  zoom     : 一覧で表示する拡大率（2〜5くらいがおすすめ）
//  focus    : 一覧で拡大して見せる位置 "横% 縦%"（例: "30% 70%"）
//  title    : 謎のタイトル
//  question : 問題文（省略可）
//  hint     : ヒント（省略可）
//  answer   : 答え
//  explain  : 解説（省略可）
// ================================================================
const PUZZLES = [
  {
    image: "images/q1.svg",
    zoom: 3.2,
    focus: "50% 45%",
    title: "第1問 ノニの島",
    question: "この画像が表すものは何？",
    hint: "サンプル：ヒントをここに書きます",
    answer: "サンプル答え1",
    explain: "サンプル：解説をここに書きます",
  },
  {
    image: "images/q2.svg",
    zoom: 4,
    focus: "50% 70%",
    title: "第2問 海の中",
    question: "？に入るカタカナは？",
    hint: "サンプル：ヒント",
    answer: "サンプル答え2",
  },
  {
    image: "images/q3.svg",
    zoom: 3,
    focus: "30% 40%",
    title: "第3問 ヤシの木",
    question: "？に入るものは？",
    hint: "サンプル：ヒント",
    answer: "サンプル答え3",
  },
  {
    image: "images/q4.svg",
    zoom: 3.5,
    focus: "60% 50%",
    title: "第4問 ウミガメ",
    question: "矢印が意味するものは？",
    answer: "サンプル答え4",
  },
  {
    image: "images/q5.svg",
    zoom: 4.5,
    focus: "80% 20%",
    title: "第5問 サンセット",
    question: "？に入る数字は？",
    hint: "サンプル：ヒント",
    answer: "サンプル答え5",
  },
  {
    image: "images/q6.svg",
    zoom: 3,
    focus: "50% 75%",
    title: "最終問題 モルディブなノニ",
    question: "ノニの正体とは？",
    hint: "サンプル：ヒント",
    answer: "サンプル最終答え",
    explain: "サンプル：最終解説",
  },
];
