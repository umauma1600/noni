// ================================================================
//  謎データ  ― ここを書き換えるだけで中身を差し替えられます
// ----------------------------------------------------------------
//  image    : 謎の全体画像（images/ フォルダに置く）。クリック後に表示
//  zoom / focus : image をどれだけ・どこを拡大するか（例: 3.2, "9% 64%"）
//                 一覧のサムネイルはこの拡大状態の image そのもので、
//                 クリック後はこの状態から全体へズームアウトする
//  thumb    : 一覧に別の画像を出したいときだけ指定（契約書の謎など）
//  title    : タイトル（省略可）
//  question : 問題文（省略可）
//  hint     : ヒント（省略可。空ならボタン非表示）
//  answer   : 答え（省略可。空ならボタン非表示）
//  explain  : 解説（省略可）
//  type     : "contract" にすると、画像の代わりに契約書の演出（contract.js）を出す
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
    thumb: "images/q2-zoom.png",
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
];
