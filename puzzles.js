// ================================================================
//  謎データ  ― ここを書き換えるだけで中身を差し替えられます
// ----------------------------------------------------------------
//  image    : 謎の全体画像（images/ フォルダに置く）。クリック後に表示
//  zoom / focus : image をどれだけ・どこを拡大するか（例: 3.2, "9% 64%"）
//                 一覧のサムネイルはこの拡大状態の image そのもので、
//                 クリック後はこの状態から全体へズームアウトする
//  clip     : 左右を何%ずつ隠して縦長の窓から始めるか（省略可。例: 37.83）
//             ズームアウトと一緒に窓も広がり、最後は画面いっぱいになる
//  title    : タイトル（省略可）
//  question : 問題文（省略可）
//  hint     : ヒント（省略可。空ならボタン非表示）
//  answer   : 答え（省略可。空ならボタン非表示）
//  explain  : 解説（省略可）
//  type     : "contract" にすると、画像の代わりに契約書の動画（contract.js）を出す（image / zoom / focus は不要）
// ================================================================
const PUZZLES = [
  {
    image: "images/q1.png",
    zoom: 3,
    focus: "12.7% 67.85%",
    title: "",
    question: "",
    hint: "",
    answer: "",
    explain: "",
  },
  {
    type: "contract",
    title: "",
    question: "",
    hint: "",
    answer: "",
    explain: "",
  },
  {
    image: "images/q3.png",
    zoom: 2.05,
    focus: "49.08% 30.2%",
    title: "",
    question: "",
    hint: "",
    answer: "",
    explain: "",
  },
  {
    image: "images/q4.png",
    zoom: 2.977,
    focus: "88.93% 49.71%",
    clip: 37.83,
    title: "",
    question: "",
    hint: "",
    answer: "",
    explain: "",
  },
  {
    image: "images/q5.png",
    zoom: 2.240,
    focus: "-11.32% 32.28%",
    clip: 27.85,
    title: "",
    question: "",
    hint: "",
    answer: "",
    explain: "",
  },
  {
    image: "images/q6.png",
    zoom: 3.638,
    focus: "83.35% 1.17%",
    clip: 28.24,
    title: "",
    question: "",
    hint: "",
    answer: "",
    explain: "",
  },
  {
    image: "images/q7.png",
    zoom: 3.121,
    focus: "48.75% 13.54%",
    title: "",
    question: "",
    hint: "",
    answer: "",
    explain: "",
  },
  {
    image: "images/q8.png",
    zoom: 1.240,
    focus: "-73.26% 3.33%",
    clip: 18.16,
    title: "",
    question: "",
    hint: "",
    answer: "",
    explain: "",
  },
];
